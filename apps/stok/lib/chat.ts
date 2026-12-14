import Anthropic from "@anthropic-ai/sdk";
import { and, asc, eq, gte, inArray, isNull } from "drizzle-orm";
import { z } from "zod";
import { screens } from "../components/screens";
import { db } from "../db";
import { assistantSuggestion, chatMessage, customer, product, productPrice, type ChatProposal, type FollowUpProposal } from "../db/schema";
import { openSuggestion } from "./assistant";
import { checkInvoiceDraft, checkPage, checkProductDraft, invoiceDraftTool, pageTool, productDraftTool } from "./chat-drafts";
import { loadSalesSummary, priorities, tl } from "./finance";
import { listLeads } from "./leads";
import { can, needsOf, type Actor } from "./permissions";
import { addDays, istanbulDate } from "./time";

// The Ana sayfa assistant: a person asks about customers, leads and sales, or asks for a Fatura, Proforma or Ürün;
// Claude answers from our records and the web. It never changes anything itself: what it proposes comes back as a
// button the person clicks (a Takip to add, a filled form to check and save, a screen to open).

export const chatModel = "claude-opus-5-5";
// Only the newest messages go to the model: the whole day stays on screen, but a long chat doesn't grow the bill.
const sentMessages = 10;

const instructions = `Sen Artek Elektronik'in asistanısın. Artek ferrit nüve, toroid, bobin, filtre ve özel trafo üretip satan küçük bir firma.
Seninle konuşanlar satış ve ofis çalışanları; teknik değiller. Kısa, sade ve sıcak Türkçe yaz; karşındakine hep "siz" de. Tarihleri "1 Eylül 2025" gibi yaz.

- Cevapların kısa olsun: birkaç kısa paragraf ya da "• " ile başlayan maddeler. Başlık, tablo ya da markdown işareti (#, **, |) kullanma.
- Sayıları ve müşteri adlarını aşağıdaki kayıtlardan al; kayıtlarda olmayan bir şeyi biliyormuş gibi yazma. Emin değilsen söyle.
- Bir firma hakkında güncel haber gerekiyorsa internette ara ve bulduğunu kaynağıyla kısaca anlat.
- Araçların hiçbiri bir şey kaydetmez; her biri kullanıcıya bir buton gösterir. Araçları önce çağır, cevabı sonra bir kez yaz; butonlardan en fazla bir kısa cümleyle bahset. Kendin bir şey kaydettiğini, gönderdiğini, oluşturduğunu ya da aradığını asla söyleme.
- Kullanıcının istediği iş bir ekranda yapılıyorsa (stok girişi, sayım, transfer, fatura yükleme …) sayfa_ac ile o ekranı öner; bir cevapta en fazla 2.
- Tutarlar KDV hariçtir.`;

const crmRules = `- Birini aramayı ya da ona e-posta yazmayı önerdiğinde takip_oner aracını çağır; bir cevapta en fazla 3 müşteri için, en önemlilerini seç. "Açık takipler" listesinde zaten olan müşteriler için çağırma; onlar için "zaten Takipler'de" de. "Takipler" sekmesi, asistanın her sabah hazırladığı arama ve e-posta listesidir.`;
const invoiceRules = `- Kullanıcı fatura ya da proforma kesmek isterse fatura_taslagi aracını çağır. Müşteriyi ve ürünleri kayıtlardaki id'lerle eşleştir; emin olamadığın bir müşteri ya da ürün varsa önce sor. Fiyat söylenmediyse kataloğun satış fiyatını (TRY ise) kullan, yoksa boş bırak. Bir PDF faturayı sisteme eklemek isteyene kutudaki ataç düğmesini söyle.`;
const productRules = `- Kullanıcı kataloğa yeni ürün eklemek isterse urun_taslagi aracını çağır. Aynı ya da çok benzer bir ürün katalogda zaten varsa önce onu söyle. Kodu benzer ürünlerin kod düzenine göre öner.`;

// What a person may do through the assistant, from their permissions.
export type Abilities = { crm: boolean; crmEdit: boolean; invoices: boolean; products: boolean; pages: { href: string; label: string }[] };
export function abilitiesOf(actor: Actor): Abilities {
  const needs = needsOf(actor);
  return {
    crm: can(actor, "crm.view"),
    crmEdit: can(actor, "crm.edit"),
    invoices: can(actor, "finance.edit"),
    products: can(actor, "products.manage"),
    pages: screens.filter((s) => s.href !== "/" && (!s.requires || needs[s.requires])).map((s) => ({ href: s.href, label: s.title ?? s.label })),
  };
}

const proposalTool: Anthropic.Beta.BetaTool = {
  name: "takip_oner",
  description:
    "Kullanıcıya bir müşteri için 'Takiplere ekle' butonu gösterir. Hiçbir şeyi kaydetmez; kullanıcı butona basarsa o gün için takip açılır.",
  strict: true,
  input_schema: {
    type: "object",
    properties: {
      musteri_id: { type: "string", description: "Kayıtlardaki müşteri id'si" },
      tur: { type: "string", enum: ["arama", "eposta"] },
      gun: { type: "string", description: "Takip günü, YYYY-AA-GG" },
      neden: { type: "string", description: "Tek cümle: neden şimdi" },
    },
    required: ["musteri_id", "tur", "gun", "neden"],
    additionalProperties: false,
  },
};
const proposalInput = z.object({
  musteri_id: z.string(),
  tur: z.enum(["arama", "eposta"]),
  gun: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  neden: z.string(),
});

export type ChatTurn = { role: "user" | "assistant"; text: string; proposals?: ChatProposal[] };
export type { FollowUpProposal };
export const isFollowUp = (p: ChatProposal): p is FollowUpProposal => !("type" in p);

// What the assistant knows, as far as the person may see: open Takipler, the customers, the newest Adaylar, the catalogue.
async function records(today: string, may: Abilities) {
  const [summary, leads, open, catalogue] = await Promise.all([
    may.crm || may.invoices ? loadSalesSummary() : null,
    may.crm ? listLeads() : [],
    !may.crm
      ? []
      : db
      .select({ customerId: customer.id, name: customer.name, kind: assistantSuggestion.kind, reason: assistantSuggestion.reason, forDay: assistantSuggestion.forDay })
      .from(assistantSuggestion)
      .innerJoin(customer, eq(customer.id, assistantSuggestion.customerId))
      .where(openSuggestion(today)),
    may.invoices || may.products
      ? db
          .select({ id: product.id, code: product.code, name: product.name, category: product.category, unit: product.unit, price: productPrice.salePrice, currency: productPrice.saleCurrency })
          .from(product)
          .leftJoin(productPrice, eq(productPrice.productId, product.id))
          .where(isNull(product.archivedAt))
          .orderBy(asc(product.code))
      : [],
  ]);
  const customers = (summary?.customerRows ?? [])
    .filter((c) => !c.archivedAt)
    .map((c) => {
      const s = summary!.byCustomer.get(c.id);
      // Without the Müşteri paneli: only what a Fatura needs.
      if (!may.crm) return [`id:${c.id}`, c.name, `VKN ${c.taxId}`].join(" | ");
      return [
        `id:${c.id}`,
        c.name,
        c.city,
        s ? `${tl(s.sales)} satış, ${s.orderDays} sipariş, son alım ${s.lastOn}, ${priorities[s.no - 1]?.label ?? ""}` : "faturası yok",
        s?.groups.length ? `ürünler: ${s.groups.slice(0, 3).join(", ")}` : "",
        s?.topProduct ? `en çok aldığı: ${s.topProduct}` : "",
        `durum: ${c.status}`,
        c.nextFollowUpOn ? `takip: ${c.nextFollowUpOn}` : "",
      ]
        .filter(Boolean)
        .join(" | ");
    });
  const newLeads = leads
    .filter((l) => !l.archivedAt)
    .slice(0, 30)
    .map((l) => [l.name, l.city, l.sector, l.why, `durum: ${l.status}`].filter(Boolean).join(" | "));
  const text = [
    `Bugün: ${today}.${summary ? ` Faturalardaki son tarih: ${summary.asOf}.` : ""}`,
    may.crm && `Açık takipler (${open.length}):\n${open.map((o) => `• ${o.name} — ${o.kind === "arama" ? "arama" : "e-posta"}, ${o.forDay}: ${o.reason}`).join("\n")}`,
    customers.length > 0 && `Müşteriler (${customers.length}):\n${customers.join("\n")}`,
    may.crm && `Son adaylar (henüz fatura kesilmemiş firmalar):\n${newLeads.join("\n")}`,
    catalogue.length > 0 &&
      `Ürün kataloğu (${catalogue.length}; id | kod | ad | kategori | birim | satış fiyatı):\n${catalogue
        .map((p) => [`id:${p.id}`, p.code, p.name, p.category, p.unit, p.price ? `${Number(p.price)} ${p.currency}` : "fiyat yok"].join(" | "))
        .join("\n")}`,
    `Açabileceği ekranlar:\n${may.pages.map((p) => `${p.href} — ${p.label}`).join("\n")}`,
  ]
    .filter(Boolean)
    .join("\n\n");
  return {
    text,
    onTakipler: new Set(open.map((o) => o.customerId)),
    customers: new Set((summary?.customerRows ?? []).map((c) => c.id)),
    products: new Set(catalogue.map((p) => p.id)),
  };
}

// Saved answers keep only their text; the buttons they showed are added back, so the assistant knows it already offered them.
const buttonText = (p: ChatProposal) => (isFollowUp(p) ? `Takiplere ekle: ${p.name} (${p.kind}, ${p.on})` : p.type === "sayfa" ? `Ekran: ${p.label} (${p.href})` : `Dolu form: ${p.title}`);
const withButtons = (t: ChatTurn) => (t.proposals?.length ? `${t.text}\n\n[Bu cevabın altında gösterilen butonlar: ${t.proposals.map(buttonText).join("; ")}]` : t.text);

// The proposal a tool call stands for, if its input checks out.
function draftFrom(call: { name: string; input: unknown }, may: Abilities, known: { customers: Set<string>; products: Set<string>; today: string }): ChatProposal | null {
  if (call.name === invoiceDraftTool.name) {
    const d = checkInvoiceDraft(call.input, known);
    return d && { type: "fatura", ...d };
  }
  if (call.name === productDraftTool.name) {
    const d = checkProductDraft(call.input);
    return d && { type: "urun", ...d };
  }
  const d = checkPage(call.input, may.pages);
  return d && { type: "sayfa", ...d };
}

export async function chat(history: ChatTurn[], may: Abilities, client = new Anthropic()): Promise<{ text: string; proposals: ChatProposal[] }> {
  const today = istanbulDate(new Date());
  const recent = history.slice(-sentMessages);
  // The conversation sent must start with the person's message.
  const messages: Anthropic.Beta.BetaMessageParam[] = recent.slice(recent.findIndex((t) => t.role === "user")).map((t) => ({ role: t.role, content: withButtons(t) }));
  const proposals: z.infer<typeof proposalInput>[] = [];
  const drafts: ChatProposal[] = [];
  const known = await records(today, may);
  const system: Anthropic.Beta.BetaTextBlockParam[] = [
    { type: "text", text: [instructions, may.crm && crmRules, may.invoices && invoiceRules, may.products && productRules].filter(Boolean).join("\n") },
    { type: "text", text: known.text, cache_control: { type: "ephemeral" } },
  ];
  // Each person gets only the tools their permissions allow.
  const tools: Anthropic.Beta.BetaToolUnion[] = [
    { type: "web_search_20260209", name: "web_search", max_uses: 3, user_location: { type: "approximate", country: "TR" } },
    pageTool(may.pages) as unknown as Anthropic.Beta.BetaTool,
    ...(may.crm ? [proposalTool] : []),
    ...(may.invoices ? [invoiceDraftTool as unknown as Anthropic.Beta.BetaTool] : []),
    ...(may.products ? [productDraftTool as unknown as Anthropic.Beta.BetaTool] : []),
  ];
  // Only input that checks out becomes a button.
  const take = (call: { name: string; input: unknown }) => {
    if (call.name === proposalTool.name) {
      const parsed = proposalInput.safeParse(call.input);
      if (parsed.success) proposals.push(parsed.data);
      return parsed.success;
    }
    const made = draftFrom(call, may, { ...known, today });
    if (made) drafts.push(made);
    return made !== null;
  };
  const parts: string[] = [];
  for (let turn = 0; turn < 6; turn++) {
    const response = await client.beta.messages.create({
      model: chatModel,
      max_tokens: 16000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system,
      output_config: { effort: "low" },
      tools,
      messages,
    });
    if (response.stop_reason === "refusal") throw new Error("Asistan bu soruya cevap vermedi; başka türlü sormayı deneyin.");
    if (response.stop_reason === "max_tokens") throw new Error("Cevap yarıda kesildi; soruyu daraltıp tekrar deneyin.");
    const said = response.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("").trim();
    if (said) parts.push(said);
    messages.push({ role: "assistant", content: response.content });
    if (response.stop_reason === "pause_turn") continue;
    const calls = response.content.filter((b) => b.type === "tool_use");
    if (response.stop_reason !== "tool_use" || !calls.length) break;
    messages.push({
      role: "user",
      content: calls.map((call) => {
        const shown = take(call);
        return {
          type: "tool_result" as const,
          tool_use_id: call.id,
          content: shown ? "Buton kullanıcıya gösterildi; kullanıcı isterse kullanır." : "Girdi geçersiz; bu öneri gösterilmedi.",
          is_error: !shown,
        };
      }),
    });
  }
  // Only customers we really have and that aren't on Takipler already, at most three; a past day becomes today.
  const ids = [...new Set(proposals.map((p) => p.musteri_id))].filter((id) => z.uuid().safeParse(id).success && !known.onTakipler.has(id));
  const found = ids.length ? await db.select({ id: customer.id, name: customer.name }).from(customer).where(inArray(customer.id, ids)) : [];
  const names = new Map(found.map((c) => [c.id, c.name]));
  const followUps = proposals
    .filter((p, i) => names.has(p.musteri_id) && proposals.findIndex((q) => q.musteri_id === p.musteri_id) === i)
    .slice(0, 3)
    .map((p) => ({ customerId: p.musteri_id, name: names.get(p.musteri_id)!, kind: p.tur, on: p.gun < today ? today : p.gun, why: p.neden }));
  return { text: parts.join("\n\n"), proposals: [...followUps, ...drafts.slice(0, 4)] };
}

// A question from the Ana sayfa: saved with today's chat, answered from the newest part of it, the answer saved too.
// If the assistant fails, the question is taken back so the person can simply ask again.
export async function askAssistant(userId: string, may: Abilities, question: string) {
  const day = istanbulDate(new Date());
  const [asked] = await db.insert(chatMessage).values({ userId, day, role: "user", text: question }).returning();
  try {
    const today = await db.select().from(chatMessage).where(and(eq(chatMessage.userId, userId), eq(chatMessage.day, day))).orderBy(asc(chatMessage.createdAt));
    const answer = await chat(
      today.map((m) => ({ role: m.role, text: m.text, proposals: m.proposals })),
      may,
    );
    const [saved] = await db.insert(chatMessage).values({ userId, day, role: "assistant", text: answer.text, proposals: answer.proposals }).returning();
    return saved;
  } catch (error) {
    await db.delete(chatMessage).where(eq(chatMessage.id, asked.id));
    throw error;
  }
}

// A filled form from one of the person's own answers: `ref` is "<message id>~<button index>".
async function proposalFor(userId: string, ref: string | undefined) {
  const [id, index] = (ref ?? "").split("~");
  if (!z.uuid().safeParse(id).success) return null;
  const [m] = await db.select({ proposals: chatMessage.proposals }).from(chatMessage).where(and(eq(chatMessage.id, id), eq(chatMessage.userId, userId)));
  return m?.proposals[Number(index)] ?? null;
}
export async function invoiceDraftFor(userId: string, ref: string | undefined) {
  const p = await proposalFor(userId, ref);
  return p && !isFollowUp(p) && p.type === "fatura" ? p.draft : null;
}
export async function productDraftFor(userId: string, ref: string | undefined) {
  const p = await proposalFor(userId, ref);
  return p && !isFollowUp(p) && p.type === "urun" ? p.draft : null;
}

// Today's chat in full, and the questions of the past week, for the person who asked them.
export async function chatHistory(userId: string, today: string) {
  const rows = await db
    .select()
    .from(chatMessage)
    .where(and(eq(chatMessage.userId, userId), gte(chatMessage.day, addDays(today, -7))))
    .orderBy(asc(chatMessage.createdAt));
  const earlier = rows.filter((m) => m.day < today);
  return {
    today: rows.filter((m) => m.day === today),
    earlierDays: [...new Set(earlier.map((m) => m.day))].sort().reverse().map((day) => ({ day, messages: earlier.filter((m) => m.day === day) })),
  };
}
