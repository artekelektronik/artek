import Anthropic from "@anthropic-ai/sdk";
import { and, asc, eq, gte, inArray, isNull, like, lte, ne, or, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "../db";
import { assistantSuggestion, customer, customerNote, deckCard, invoice, invoiceLine, lead, leadEvent, notification, payment, product, quote, quoteRequest, stock, user, userPanel, userRole } from "../db/schema";
import { logActivity } from "./activity";
import { parseInput, UserError } from "./errors";
import { activeRestrictions, restrictionFor } from "./firm-restriction";
import { getRates } from "./exchange-rates";
import { countedInvoice, loadSalesSummary } from "./finance";
import { shortName, tlShort } from "./finance-calc";
import { appUrl, sentSince } from "./finance-reminders";
import { requirePermission } from "./guard";
import { owed, paymentsTrackedFrom } from "./payment-state";
import { can } from "./permissions";
import { loadPrices } from "./prices";
import { loadLabor } from "./quote";
import { firmKey } from "./opportunity-text";
import { laborPerUnit, unitCost } from "./quote-calc";
import { requestChannelLabels, type RequestChannel } from "./request-source";
import {
  adayWeekLimit,
  callOutcomes,
  daysBetween,
  deckKindTitles,
  deckLimit,
  deckMinutes,
  draftText,
  fillDraft,
  isEmail,
  orderDeck,
  orderWithinDays,
  overdueAfterDays,
  quoteOutcomeLabels,
  quoteSilentDays,
  recontactDays,
  repeatDue,
  requestedQuantity,
  runChecks,
  silentAfterDays,
  skipReasons,
  streak,
  weeklySentences,
  type CallOutcome,
  type DeckKind,
  type DeckOwner,
  type SkipReason,
  type WeekStats,
} from "./sales-deck-calc";
import { addDays, istanbulDate, istanbulTimeOn, weekStart } from "./time";

// Deste: every morning (and whenever a Talep comes in) the server deals the day's cards in a fixed order; a person
// closes each with one press. Nothing is sent from here: Gönder opens the text in their mail app.

export const deckRewriteModel = "claude-haiku-5-5";

export type DeckCardRow = typeof deckCard.$inferSelect;
type Candidate = Omit<typeof deckCard.$inferInsert, "forDay" | "id" | "status" | "createdAt">;

const dayText = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("tr-TR", { day: "numeric", month: "long" });
const excerptOf = (text: string, max = 90) => (text.length > max ? `${text.slice(0, max).trimEnd()}…` : text);
const noContact = { ilgilenmiyor: "Müşteri 'ilgilenmiyor' durumunda", kapandi: "Şirket kapanmış görünüyor" } as const;

// Everything the cards are made from, read once per build.
async function loadContext(today: string) {
  const since90 = istanbulTimeOn(addDays(today, -90));
  const since14 = istanbulTimeOn(addDays(today, -recontactDays));
  const [customers, summary, requests, quotes, leads, lines, recentCards, recentSuggestions, recentNotes, rakip, restrictions, overdueRows, stockRows, products] = await Promise.all([
    db.select().from(customer).where(isNull(customer.archivedAt)),
    loadSalesSummary(),
    db.select().from(quoteRequest).where(or(eq(quoteRequest.status, "yeni"), and(eq(quoteRequest.status, "yanitlandi"), eq(quoteRequest.channel, "form"), gte(quoteRequest.createdAt, since90)))).orderBy(asc(quoteRequest.createdAt)),
    db.select().from(quote).where(isNull(quote.outcome)).orderBy(asc(quote.createdAt)),
    db.select().from(lead).where(and(eq(lead.status, "ulasildi"), isNull(lead.archivedAt))).orderBy(asc(lead.lastSeenAt)),
    db
      .select({ customerId: invoice.customerId, productName: invoiceLine.productName, productId: invoiceLine.productId, issuedOn: invoice.issuedOn, quantity: invoiceLine.quantity })
      .from(invoiceLine)
      .innerJoin(invoice, eq(invoice.id, invoiceLine.invoiceId))
      .where(and(countedInvoice, ne(invoice.type, "IADE"))),
    db.select({ customerId: deckCard.customerId, decidedAt: deckCard.decidedAt }).from(deckCard).where(and(inArray(deckCard.status, ["gonderildi", "arandi"]), gte(deckCard.decidedAt, since14))),
    db.select({ customerId: assistantSuggestion.customerId, doneOn: assistantSuggestion.doneOn }).from(assistantSuggestion).where(and(inArray(assistantSuggestion.status, ["gonderildi", "yapildi"]), gte(assistantSuggestion.doneOn, addDays(today, -recontactDays)))),
    db.select({ customerId: customerNote.customerId, createdAt: customerNote.createdAt }).from(customerNote).where(and(gte(customerNote.createdAt, since14), or(sql`${customerNote.body} like 'E-posta gönderildi%'`, sql`${customerNote.body} like 'Arandı%'`))),
    db.selectDistinct({ customerId: assistantSuggestion.customerId }).from(assistantSuggestion).where(eq(assistantSuggestion.closeReason, "rakip")),
    activeRestrictions(),
    db
      .select({ customerId: invoice.customerId, total: invoice.totalAmount, paid: sql<string | null>`(select sum(${payment.amount}) from ${payment} where ${payment.invoiceId} = ${invoice.id})` })
      .from(invoice)
      .where(and(countedInvoice, ne(invoice.type, "IADE"), gte(invoice.issuedOn, paymentsTrackedFrom), lte(invoice.issuedOn, addDays(today, -overdueAfterDays)))),
    db.select({ productId: stock.productId, total: sql<string>`sum(${stock.physical})` }).from(stock).groupBy(stock.productId),
    db.select({ id: product.id, code: product.code, name: product.name, unit: product.unit }).from(product).where(isNull(product.archivedAt)),
  ]);

  const lastContact = new Map<string, number>();
  const touch = (customerId: string | null, day: string) => {
    if (!customerId) return;
    const days = daysBetween(day, today);
    if (!lastContact.has(customerId) || lastContact.get(customerId)! > days) lastContact.set(customerId, days);
  };
  for (const c of recentCards) touch(c.customerId, istanbulDate(c.decidedAt!));
  for (const s of recentSuggestions) touch(s.customerId, s.doneOn!);
  for (const n of recentNotes) touch(n.customerId, istanbulDate(n.createdAt));

  const restricted = new Map<string, string>();
  for (const r of rakip) restricted.set(r.customerId, "Daha önce 'Rakip firma' diye kapatılmış");
  for (const c of customers) {
    // Ürün fırsatları's "paylaşım kapalı" list: by linked customer, or the same firm by cleaned name or site.
    const r = restrictions.find((x) => x.customerId === c.id) ?? restrictionFor(firmKey(c.name, c.website), restrictions);
    if (r) restricted.set(c.id, `Paylaşım kapalı: ${r.reason}`);
    if (c.status in noContact) restricted.set(c.id, noContact[c.status as keyof typeof noContact]);
  }

  const overdue = new Map<string, { count: number; amount: number | null }>();
  for (const r of overdueRows) {
    if (!r.customerId || !owed(Number(r.total), Number(r.paid ?? 0))) continue;
    const o = overdue.get(r.customerId) ?? { count: 0, amount: null };
    o.count++;
    overdue.set(r.customerId, o);
  }
  const stockOf = new Map(stockRows.map((r) => [r.productId, Number(r.total)]));
  const productByCode = new Map(products.map((p) => [p.code.toLocaleUpperCase("tr"), p]));
  const productById = new Map(products.map((p) => [p.id, p]));
  const productIdByName = new Map<string, string>();
  for (const l of lines) if (l.productId) productIdByName.set(l.productName, l.productId);

  return { today, customers, summary, requests, quotes, leads, lines, lastContact, restricted, overdue, stockOf, productByCode, productById, productIdByName };
}
type Context = Awaited<ReturnType<typeof loadContext>>;

const customerChecks = (ctx: Context, customerId: string | null, extra: Partial<Parameters<typeof runChecks>[0]> = {}) =>
  runChecks({
    restricted: customerId ? (ctx.restricted.get(customerId) ?? null) : null,
    lastContactDays: customerId ? (ctx.lastContact.get(customerId) ?? null) : null,
    overdue: customerId ? (ctx.overdue.get(customerId) ?? { count: 0, amount: null }) : undefined,
    ...extra,
  });

// A customer that can be written to or called, and how.
function reach(c: typeof customer.$inferSelect, prefer: DeckOwner): { owner: DeckOwner; to: string } | null {
  const canEmail = Boolean(c.email) && !c.emailOptOutAt;
  if (prefer === "yazi" && canEmail) return { owner: "yazi", to: c.email! };
  if (c.phone) return { owner: "telefon", to: c.phone };
  return canEmail ? { owner: "yazi", to: c.email! } : null;
}

const card = (kind: DeckKind, owner: DeckOwner, rest: Omit<Candidate, "kind" | "owner" | "title" | "minutes" | "subject" | "body">, facts: Parameters<typeof draftText>[2]): Candidate => {
  const d = draftText(kind, owner, facts);
  return { kind, owner, title: deckKindTitles[kind], minutes: deckMinutes[kind], subject: d.subject, body: d.body, ...rest };
};

// (a) Gelen talep: every request still "yeni". E-mail when the contact is an address, a call otherwise.
function talepCards(ctx: Context): Candidate[] {
  return ctx.requests
    .filter((r) => r.status === "yeni")
    .map((r) => {
      const owner: DeckOwner = isEmail(r.contact) ? "yazi" : "telefon";
      const p = r.productCode ? ctx.productByCode.get(r.productCode.toLocaleUpperCase("tr")) : undefined;
      const needed = requestedQuantity(`${r.subject ?? ""} ${r.message}`);
      const available = p ? (ctx.stockOf.get(p.id) ?? 0) : null;
      const hours = Math.max(0, Math.round((istanbulTimeOn(ctx.today, "08:00:00").getTime() - r.createdAt.getTime()) / 3_600_000));
      const waited = istanbulDate(r.createdAt) === ctx.today ? "Bugün geldi" : `${daysBetween(istanbulDate(r.createdAt), ctx.today)} gündür cevapsız`;
      const channel = requestChannelLabels[r.channel as RequestChannel] ?? r.channel;
      return card(
        "talep",
        owner,
        {
          refId: r.id,
          customerId: null,
          name: r.name,
          to: r.contact,
          why: `${r.channel === "magaza" ? "Karaköy'e geldi" : `${channel} ile geldi`}, ${dayText(istanbulDate(r.createdAt))}: "${excerptOf(r.subject ? `${r.subject}: ${r.message}` : r.message)}". ${waited}${hours && istanbulDate(r.createdAt) === ctx.today ? ` (${hours} saat)` : ""}; aynı gün cevap kuralı.`,
          checks: runChecks({ restricted: null, lastContactDays: null, stock: p && available !== null ? { productCode: p.code, needed, available } : null }),
        },
        { product: p?.name ?? r.subject ?? r.productCode ?? null, excerpt: excerptOf(r.subject ?? r.message, 60), channel, stockShort: p && available !== null && needed !== null && available < needed ? { available, needed } : null },
      );
    });
}

// Which Müşteri a Fiyat çalışması names, by the name typed on it.
function matchCustomer(ctx: Context, name: string | null) {
  if (!name?.trim()) return null;
  const norm = (s: string) => s.toLocaleUpperCase("tr").replace(/[^A-ZÇĞİÖŞÜ0-9 ]/g, " ").replace(/\s+/g, " ").trim();
  const wanted = norm(name);
  return ctx.customers.find((c) => norm(c.name) === wanted || norm(shortName(c.name)) === wanted || norm(c.name).startsWith(`${wanted} `)) ?? null;
}

// (b) Teklif: a Fiyat çalışması not sent yet, or sent and silent for three days.
async function teklifCards(ctx: Context): Promise<Candidate[]> {
  const due = ctx.quotes.filter((q) => (q.sentOn === null ? istanbulDate(q.createdAt) <= ctx.today : q.sentOn <= addDays(ctx.today, -quoteSilentDays)));
  if (!due.length) return [];
  const [prices, labor, rates] = await Promise.all([loadPrices(), loadLabor(), getRates()]);
  return due.flatMap((q) => {
    const c = matchCustomer(ctx, q.customer);
    const p = q.productId ? ctx.productById.get(q.productId) : undefined;
    const productName = p?.name ?? q.title;
    const quantity = Number(q.quantity);
    const materials = q.materials.map((m) => ({ quantity: m.quantity, price: prices.get(m.productId)?.purchasePrice ?? null, currency: prices.get(m.productId)?.purchaseCurrency ?? null }));
    const perUnitLabor = q.laborMinutes ? (Number(q.laborMinutes) / 60) * labor.rate : laborPerUnit(q.productId ? labor.byProduct.get(q.productId) : undefined, labor.rate);
    const cost = unitCost(materials, perUnitLabor, rates);
    const unitPrice = q.unitPrice ? Number(q.unitPrice) : null;
    const amountText = unitPrice ? tlShort(unitPrice * quantity) : null;
    const to = c ? reach(c, "yazi") : null;
    const owner: DeckOwner = to?.owner ?? "yazi";
    const why = q.sentOn
      ? `${dayText(q.sentOn)}'ta ${productName} için ${amountText ?? "teklif"} gitti, ${daysBetween(q.sentOn, ctx.today)} gündür cevap yok.${c && ctx.summary.byCustomer.get(c.id) ? ` Daha önce ${ctx.summary.byCustomer.get(c.id)!.orderDays} kez bizden almışlar.` : ""} Kısa bir hatırlatma yazdım.`
      : `${dayText(istanbulDate(q.createdAt))}'ta hazırlanan ${productName} fiyat çalışması (${amountText ?? "fiyat girilmemiş"}) henüz gönderilmedi. Teklif isteyene aynı gün cevap kuralı.`;
    return [
      card(
        "teklif",
        owner,
        {
          refId: q.id,
          customerId: c?.id ?? null,
          name: q.customer?.trim() || q.title,
          to: to?.to ?? null,
          why,
          checks: customerChecks(ctx, c?.id ?? null, { price: { unitPrice, unitCost: q.materials.length || perUnitLabor ? cost.total : null, missing: cost.missing } }),
        },
        { product: productName, quantity, unit: p?.unit, dateText: q.sentOn ? dayText(q.sentOn) : undefined, amountText, days: q.sentOn ? daysBetween(q.sentOn, ctx.today) : 0 },
      ),
    ];
  });
}

// (c) Tekrar alım: due by the customer's own rhythm on a product.
function tekrarCards(ctx: Context): Candidate[] {
  const byId = new Map(ctx.customers.map((c) => [c.id, c]));
  return repeatDue(
    ctx.lines.flatMap((l) => (l.customerId ? [{ customerId: l.customerId, productName: l.productName, issuedOn: l.issuedOn, quantity: Number(l.quantity) }] : [])),
    ctx.today,
  ).flatMap((d) => {
    const c = byId.get(d.customerId);
    if (!c || c.status in noContact) return [];
    const to = reach(c, "yazi");
    if (!to) return [];
    const productId = ctx.productIdByName.get(d.productName);
    const p = productId ? ctx.productById.get(productId) : undefined;
    const available = p ? (ctx.stockOf.get(p.id) ?? 0) : null;
    return [
      card(
        "tekrar_alim",
        to.owner,
        {
          refId: c.id,
          customerId: c.id,
          name: shortName(c.name),
          to: to.to,
          why: `${d.productName} ürününü genelde ${d.avgDays} günde bir alıyorlar (${d.orders} sipariş); son alımdan ${d.sinceDays} gün geçti (${d.sinceDays}/${d.avgDays}). Stok ve fiyatla hatırlatma hazır.`,
          checks: customerChecks(ctx, c.id, { stock: p && available !== null ? { productCode: p.code, needed: d.usualQuantity, available } : null }),
        },
        { product: d.productName, quantity: d.usualQuantity, unit: p?.unit, days: d.sinceDays, avgDays: d.avgDays, orders: d.orders },
      ),
    ];
  });
}

// (d) Geri kazan: regulars silent for three months, the biggest first.
// `only`: dealt by hand from Müşteriler for these firms, whatever their Öncelik.
function geriKazanCards(ctx: Context, only?: Set<string>): Candidate[] {
  const byId = new Map(ctx.customers.map((c) => [c.id, c]));
  return ctx.summary.customers
    .filter((s) => (only ? only.has(s.customerId) : s.no === 1))
    .flatMap((s) => {
      const c = byId.get(s.customerId);
      if (!c || c.status in noContact) return [];
      const to = reach(c, "telefon");
      if (!to) return [];
      return [
        card(
          "geri_kazan",
          to.owner,
          {
            refId: c.id,
            customerId: c.id,
            name: shortName(c.name),
            to: to.to,
            why: `${s.orderDays} kez bizden aldılar (${tlShort(s.sales)}), son alım ${dayText(s.lastOn)}; ${s.idle} gündür yok. En çok ${s.topProduct || s.groups[0] || "ürün"} almışlar.`,
            checks: customerChecks(ctx, c.id),
          },
          { orders: s.orderDays, days: s.idle, product: s.topProduct || null },
        ),
      ];
    });
}

// (e) Sessiz: wrote from the site, got an answer two weeks ago or more, and nothing since.
function sessizCards(ctx: Context): Candidate[] {
  const newest = new Map<string, Date>();
  for (const r of ctx.requests) {
    const k = r.contact.trim().toLocaleLowerCase("tr");
    if (!newest.has(k) || newest.get(k)! < r.createdAt) newest.set(k, r.createdAt);
  }
  return ctx.requests
    .filter((r) => r.status === "yanitlandi" && r.channel === "form" && r.statusAt && istanbulDate(r.statusAt) <= addDays(ctx.today, -silentAfterDays) && newest.get(r.contact.trim().toLocaleLowerCase("tr"))?.getTime() === r.createdAt.getTime())
    .map((r) => {
      const owner: DeckOwner = isEmail(r.contact) ? "yazi" : "telefon";
      const days = daysBetween(istanbulDate(r.statusAt!), ctx.today);
      return card(
        "sessiz",
        owner,
        {
          refId: r.id,
          customerId: null,
          name: r.name,
          to: r.contact,
          why: `${dayText(istanbulDate(r.createdAt))}'ta siteden yazdı (${excerptOf(r.subject ?? r.message, 60)}), ${dayText(istanbulDate(r.statusAt!))}'ta cevaplandı; ${days} gündür ses yok.`,
          checks: runChecks({ restricted: null, lastContactDays: days }),
        },
        { product: r.subject ?? r.productCode ?? null, dateText: dayText(istanbulDate(r.createdAt)), days },
      );
    });
}

// (f) Aday: reached once, to be followed up; two a week at most.
function adayCards(ctx: Context, room: number): Candidate[] {
  if (room <= 0) return [];
  return ctx.leads
    .flatMap((l) => {
      const to = l.contact.phone ? { owner: "telefon" as const, to: l.contact.phone } : l.contact.email ? { owner: "yazi" as const, to: l.contact.email } : null;
      if (!to) return [];
      return [
        card(
          "aday",
          to.owner,
          {
            refId: l.id,
            customerId: l.customerId,
            name: l.name,
            to: to.to,
            why: `Adaylar'da "Ulaşıldı" durumunda${l.sector ? ` (${l.sector})` : ""}${l.city ? `, ${l.city}` : ""}; takibi planlanmış.${l.why ? ` ${excerptOf(l.why, 80)}` : ""}`,
            checks: runChecks({ restricted: null, lastContactDays: null }),
          },
          { sector: l.sector },
        ),
      ];
    })
    .slice(0, room);
}

const anthropicClient = () => (process.env.ANTHROPIC_API_KEY ? new Anthropic({ timeout: 15_000, maxRetries: 0 }) : null);

const rewriteSystem = `Artek Elektronik'in satış asistanısın. Sana bir Türkçe e-posta taslağı verilecek. Onu doğal, kısa ve sıcak bir dille yeniden yaz; "siz" dili, resmi ama samimi, emoji yok, en fazla 110 kelime.
Kurallar: {{FIRMA}} ve {{KISI}} yer tutucularını aynen koru; taslaktaki ürün, adet, tarih, tutar ve stok bilgilerini değiştirme, yenisini ekleme; fiyat, indirim ya da teslim süresi vaat etme. Konu satırı kısa kalsın. Son satırlar "İyi çalışmalar,\\nArtek Elektronik" olsun.`;
const rewriteSchema = { type: "object", additionalProperties: false, required: ["subject", "body"], properties: { subject: { type: "string" }, body: { type: "string" } } };
const rewriteOutput = z.object({ subject: z.string().min(1), body: z.string().min(1) });

// E-mail cards go through a small model for natural wording; the template stays if the model is off or fails.
// Only the template goes out: the firm and the person stay as placeholders until the text is filled here.
async function rewriteDraft(c: Candidate, client: Anthropic | null) {
  if (!client || c.owner !== "yazi") return c;
  try {
    const response = await client.messages.create({
      model: deckRewriteModel,
      max_tokens: 800,
      system: rewriteSystem,
      output_config: { format: { type: "json_schema", schema: rewriteSchema } },
      messages: [{ role: "user", content: JSON.stringify({ konu: c.subject, govde: c.body }) }],
    });
    const text = response.content.find((b) => b.type === "text");
    if (!text || text.type !== "text") return c;
    const parsed = rewriteOutput.safeParse(JSON.parse(text.text));
    if (!parsed.success || !parsed.data.body.includes("{{KISI}}")) return c;
    return { ...c, subject: parsed.data.subject, body: parsed.data.body };
  } catch {
    return c;
  }
}

// Deals today's cards: carries over what is still open, adds new ones in the fixed order up to the limit.
// Safe to run again: a ref decided in the last two weeks is not dealt again, "Sonra" comes back the next day,
// and one firm gets one card a day. Returns how many were dealt.
export async function buildDeck(today: string, client = anthropicClient()) {
  const since14 = istanbulTimeOn(addDays(today, -recontactDays));
  const recent = await db.select().from(deckCard).where(or(eq(deckCard.status, "bekliyor"), eq(deckCard.forDay, today), gte(deckCard.decidedAt, since14), gte(deckCard.forDay, weekStart(today))));
  const open = recent.filter((c) => c.status === "bekliyor");
  const room = deckLimit - open.length;
  if (room <= 0) return { dealt: 0, open: open.length };

  // A Sonra pressed today waits until tomorrow, also on a card carried over from an earlier day.
  const blocked = new Set(recent.filter((c) => c.status !== "sonra" || c.forDay === today || (c.decidedAt && istanbulDate(c.decidedAt) === today)).map((c) => `${c.kind}:${c.refId}`));
  const firmsToday = new Set(recent.filter((c) => c.customerId && (c.status === "bekliyor" || c.forDay === today)).map((c) => c.customerId));
  const adayThisWeek = recent.filter((c) => c.kind === "aday" && c.forDay >= weekStart(today)).length;

  const ctx = await loadContext(today);
  const candidates = [...talepCards(ctx), ...(await teklifCards(ctx)), ...tekrarCards(ctx), ...geriKazanCards(ctx), ...sessizCards(ctx), ...adayCards(ctx, adayWeekLimit - adayThisWeek)];
  const chosen: Candidate[] = [];
  for (const c of candidates) {
    if (chosen.length >= room) break;
    if (blocked.has(`${c.kind}:${c.refId}`)) continue;
    if (c.customerId && firmsToday.has(c.customerId)) continue;
    blocked.add(`${c.kind}:${c.refId}`);
    if (c.customerId) firmsToday.add(c.customerId);
    chosen.push(c);
  }
  if (!chosen.length) return { dealt: 0, open: open.length };
  const written = await Promise.all(chosen.map((c) => rewriteDraft(c, client)));
  const rows = await db
    .insert(deckCard)
    .values(written.map((c) => ({ ...c, subject: fillDraft(c.subject ?? "", { firm: c.name }), body: fillDraft(c.body ?? "", { firm: c.name }), forDay: today })))
    .onConflictDoNothing()
    .returning({ id: deckCard.id });
  return { dealt: rows.length, open: open.length + rows.length };
}

// ---- What the page shows ----

export type DeckView = Awaited<ReturnType<typeof getDeck>>;

// The Satış screen, in one read: today's deck, what is done, the month's results, the run, and the week in sentences.
// `cached: false` in tests, where the Next cache isn't running.
export async function getDeck(headers: Headers, { now = new Date(), cached = true } = {}) {
  const actor = await requirePermission(headers, "crm.view");
  const today = istanbulDate(now);
  await buildDeck(today);
  const finance = can(actor, "finance.view");
  const [cards, days, month, week, summary, waiting, liveLeads] = await Promise.all([
    db.select().from(deckCard).where(or(eq(deckCard.status, "bekliyor"), and(eq(deckCard.forDay, today)), gte(deckCard.decidedAt, istanbulTimeOn(today)))).orderBy(asc(deckCard.createdAt)),
    deckDays(today),
    monthResults(today, finance),
    weeklySalesSummary(today),
    loadSalesSummary({ cached }),
    db.select({ n: sql<number>`count(*)::int` }).from(quoteRequest).where(eq(quoteRequest.status, "yeni")),
    db.select({ n: sql<number>`count(*)::int` }).from(lead).where(isNull(lead.archivedAt)),
  ]);
  const open = orderDeck(cards.filter((c) => c.status === "bekliyor"));
  const doneToday = cards.filter((c) => c.status !== "bekliyor" && c.decidedAt && istanbulDate(c.decidedAt) === today).sort((a, b) => b.decidedAt!.getTime() - a.decidedAt!.getTime());
  const todayCards = cards.filter((c) => c.forDay === today || c.status === "bekliyor" || doneToday.includes(c));
  const warnings = new Map<string, number>();
  for (const c of todayCards) for (const k of c.checks) if (!k.ok) warnings.set(k.label.split(":")[0].split(" (")[0], (warnings.get(k.label.split(":")[0].split(" (")[0]) ?? 0) + 1);
  const rows = new Map(summary.customerRows.map((c) => [c.id, c]));
  const lapsed = summary.customers.filter((c) => c.no === 1 && !rows.get(c.customerId)?.archivedAt);
  return {
    today,
    canEdit: can(actor, "crm.edit"),
    finance,
    open,
    doneToday,
    total: open.length + doneToday.length,
    minutesLeft: open.reduce((s, c) => s + c.minutes, 0),
    month,
    streak: streak(days, today),
    warnings: [...warnings].map(([label, count]) => ({ label, count })),
    week,
    links: { winBack: lapsed.length, leads: liveLeads[0].n, waiting: waiting[0].n },
  };
}

// Cards per day with how many are still open, for the run.
async function deckDays(today: string) {
  const rows = await db
    .select({ day: deckCard.forDay, total: sql<number>`count(*)::int`, open: sql<number>`count(*) filter (where ${deckCard.status} = 'bekliyor')::int` })
    .from(deckCard)
    .where(gte(deckCard.forDay, addDays(today, -60)))
    .groupBy(deckCard.forDay);
  return rows;
}

// "Bu ay desteden çıkan": a sent or called card followed within a month by a confirmed sales invoice of that firm,
// counted in the month the invoice was issued. Amounts only with the Finans paneli.
export async function monthResults(today: string, finance: boolean) {
  const monthStart = `${today.slice(0, 7)}-01`;
  const cards = await db
    .select({ id: deckCard.id, kind: deckCard.kind, name: deckCard.name, customerId: deckCard.customerId, decidedAt: deckCard.decidedAt })
    .from(deckCard)
    .where(and(inArray(deckCard.status, ["gonderildi", "arandi"]), gte(deckCard.decidedAt, istanbulTimeOn(addDays(monthStart, -orderWithinDays)))));
  const withFirm = cards.filter((c) => c.customerId);
  if (!withFirm.length) return { count: 0, amount: finance ? 0 : null, names: [] as string[] };
  const invoices = await db
    .select({ id: invoice.id, customerId: invoice.customerId, issuedOn: invoice.issuedOn, netAmount: invoice.netAmount })
    .from(invoice)
    .where(and(countedInvoice, ne(invoice.type, "IADE"), gte(invoice.issuedOn, monthStart), inArray(invoice.customerId, withFirm.map((c) => c.customerId!))));
  const counted = new Set<string>();
  const names: string[] = [];
  let amount = 0;
  for (const c of withFirm.sort((a, b) => a.decidedAt!.getTime() - b.decidedAt!.getTime())) {
    const day = istanbulDate(c.decidedAt!);
    const hit = invoices.filter((i) => i.customerId === c.customerId && i.issuedOn > day && i.issuedOn <= addDays(day, orderWithinDays) && !counted.has(i.id));
    if (!hit.length) continue;
    for (const i of hit) {
      counted.add(i.id);
      amount += Number(i.netAmount);
    }
    names.push(`${c.name} (${c.kind === "tekrar_alim" ? "tekrar alım" : c.kind === "teklif" ? "teklif" : c.kind === "geri_kazan" ? "geri kazan" : c.kind} kartı)`);
  }
  return { count: names.length, amount: finance ? amount : null, names };
}

// ---- One press per card ----

async function openCard(id: string) {
  const [c] = await db.select().from(deckCard).where(eq(deckCard.id, id));
  if (!c) throw new UserError("Kart bulunamadı.");
  if (c.status !== "bekliyor") throw new UserError("Bu kart zaten kapatıldı.");
  return c;
}

const textInput = z.object({
  id: z.uuid(),
  subject: z.string().trim().min(1, { error: "Konu boş olamaz." }).max(200),
  body: z.string().trim().min(1, { error: "Metin boş olamaz." }).max(5000),
});

// Gönder: the text is kept and the card closed; the e-mail itself opens in the person's mail app from the browser.
// A Talep card marks its request answered; a Teklif card that was never sent gets today as its sent day.
export async function sendCard(headers: Headers, input: z.input<typeof textInput>) {
  const actor = await requirePermission(headers, "crm.edit");
  const data = parseInput(textInput, input);
  const c = await openCard(data.id);
  const today = istanbulDate(new Date());
  await db.transaction(async (tx) => {
    await tx.update(deckCard).set({ status: "gonderildi", subject: data.subject, body: data.body, decidedAt: new Date(), decidedBy: actor.userId }).where(eq(deckCard.id, c.id));
    await afterContact(tx, c, actor.userId, today, `E-posta gönderildi (${c.to ?? "—"}): ${data.subject}\n\n${data.body}`);
  });
}

export async function saveCardText(headers: Headers, input: z.input<typeof textInput>) {
  await requirePermission(headers, "crm.edit");
  const data = parseInput(textInput, input);
  await openCard(data.id);
  await db.update(deckCard).set({ subject: data.subject, body: data.body }).where(eq(deckCard.id, data.id));
}

// Sonra: closed for today, dealt again tomorrow.
export async function laterCard(headers: Headers, id: string) {
  const actor = await requirePermission(headers, "crm.edit");
  const c = await openCard(id);
  await db.update(deckCard).set({ status: "sonra", decidedAt: new Date(), decidedBy: actor.userId }).where(eq(deckCard.id, c.id));
}

const skipInput = z.object({ id: z.uuid(), reason: z.enum(Object.keys(skipReasons) as [SkipReason, ...SkipReason[]], { error: "Sebep seçin." }) });

// Atla: one reason, one press. "Zaten yapıldı" on a Talep marks the request answered.
export async function skipCard(headers: Headers, input: z.input<typeof skipInput>) {
  const actor = await requirePermission(headers, "crm.edit");
  const data = parseInput(skipInput, input);
  const c = await openCard(data.id);
  await db.transaction(async (tx) => {
    await tx.update(deckCard).set({ status: "atlandi", skipReason: data.reason, decidedAt: new Date(), decidedBy: actor.userId }).where(eq(deckCard.id, c.id));
    if (data.reason === "zaten_yapildi" && c.kind === "talep") await tx.update(quoteRequest).set({ status: "yanitlandi", statusBy: actor.userId, statusAt: new Date() }).where(and(eq(quoteRequest.id, c.refId), eq(quoteRequest.status, "yeni")));
  });
}

const callInput = z.object({ id: z.uuid(), outcome: z.enum(Object.keys(callOutcomes) as [CallOutcome, ...CallOutcome[]], { error: "Ne olduğunu seçin." }) });

// Aradım: one question (cevap geldi / ulaşılamadı / ilgilenmiyor), written as the card's outcome and on the firm's notes.
export async function calledCard(headers: Headers, input: z.input<typeof callInput>) {
  const actor = await requirePermission(headers, "crm.edit");
  const data = parseInput(callInput, input);
  const c = await openCard(data.id);
  const today = istanbulDate(new Date());
  await db.transaction(async (tx) => {
    await tx.update(deckCard).set({ status: "arandi", callOutcome: data.outcome, decidedAt: new Date(), decidedBy: actor.userId }).where(eq(deckCard.id, c.id));
    if (data.outcome !== "cevap_yok") await afterContact(tx, c, actor.userId, today, `Arandı (${today}): ${callOutcomes[data.outcome]} · ${c.title}`);
    if (c.kind === "aday") await tx.insert(leadEvent).values({ leadId: c.refId, kind: "not", text: `Desteden arandı: ${callOutcomes[data.outcome]}`, userId: actor.userId });
    if (data.outcome === "ilgilenmiyor" && c.customerId) await tx.update(customer).set({ status: "ilgilenmiyor", updatedAt: new Date() }).where(eq(customer.id, c.customerId));
  });
}

// What a sent or answered card changes elsewhere: the request, the teklif, the firm's notes.
async function afterContact(tx: Parameters<Parameters<typeof db.transaction>[0]>[0], c: DeckCardRow, userId: string, today: string, note: string) {
  if (c.kind === "talep" || c.kind === "sessiz") await tx.update(quoteRequest).set({ status: "yanitlandi", statusBy: userId, statusAt: new Date() }).where(and(eq(quoteRequest.id, c.refId), eq(quoteRequest.status, "yeni")));
  if (c.kind === "teklif") await tx.update(quote).set({ sentOn: today, updatedAt: new Date() }).where(and(eq(quote.id, c.refId), isNull(quote.sentOn)));
  if (c.customerId) await tx.insert(customerNote).values({ customerId: c.customerId, userId, body: `${note}` });
}

// Geri al: a card closed today opens again in its old place; nothing is sent. What the press wrote elsewhere is undone
// where it is clearly the card's own: the Talep's "yanıtlandı", the Teklif's sent day or sonuç, the firm note, the Aday event.
// A customer status set by "ilgilenmiyor" is kept, because the earlier status is not known; the caller says so.
export async function reopenCard(headers: Headers, id: string) {
  const actor = await requirePermission(headers, "crm.edit");
  const [c] = await db.select().from(deckCard).where(eq(deckCard.id, id));
  if (!c) throw new UserError("Kart bulunamadı.");
  if (c.status === "bekliyor") throw new UserError("Bu kart zaten açık.");
  const today = istanbulDate(new Date());
  if (!c.decidedAt || istanbulDate(c.decidedAt) !== today) throw new UserError("Yalnızca bugün kapatılan kart geri alınır.");
  const since = c.decidedAt;
  const kept: string[] = [];
  await db.transaction(async (tx) => {
    await tx.update(deckCard).set({ status: "bekliyor", skipReason: null, callOutcome: null, decidedAt: null, decidedBy: null }).where(eq(deckCard.id, c.id));
    // If the deck dealt the same thing again after the press, that copy goes; the original keeps its place.
    await tx.delete(deckCard).where(and(eq(deckCard.kind, c.kind), eq(deckCard.refId, c.refId), eq(deckCard.status, "bekliyor"), ne(deckCard.id, c.id), gte(deckCard.createdAt, since)));
    if (c.kind === "talep") await tx.update(quoteRequest).set({ status: "yeni", statusBy: actor.userId, statusAt: new Date() }).where(and(eq(quoteRequest.id, c.refId), eq(quoteRequest.status, "yanitlandi"), gte(quoteRequest.statusAt, since)));
    if (c.kind === "teklif" && c.status === "gonderildi") await tx.update(quote).set({ sentOn: null, updatedAt: new Date() }).where(and(eq(quote.id, c.refId), eq(quote.sentOn, today)));
    if (c.kind === "teklif" && c.skipReason?.startsWith("sonuc:")) await tx.update(quote).set({ outcome: null, updatedAt: new Date() }).where(eq(quote.id, c.refId));
    if (c.customerId)
      await tx.delete(customerNote).where(and(eq(customerNote.customerId, c.customerId), gte(customerNote.createdAt, since), or(like(customerNote.body, "E-posta gönderildi%"), like(customerNote.body, "Arandı (%"), like(customerNote.body, "Teklif sonucu:%"))));
    if (c.kind === "aday" && c.status === "arandi") await tx.delete(leadEvent).where(and(eq(leadEvent.leadId, c.refId), gte(leadEvent.createdAt, since), like(leadEvent.text, "Desteden arandı:%")));
  });
  if (c.callOutcome === "ilgilenmiyor" && c.customerId) kept.push("Müşterinin durumu 'ilgilenmiyor' olarak kaldı; Müşteriler'den düzeltebilirsin.");
  return kept;
}

const quoteOutcomeInput = z.object({ id: z.uuid(), outcome: z.enum(["siparis", "olmadi"], { error: "Sonuç seçin." }) });

// On a Teklif card: sipariş oldu / olmadı, written on the Fiyat çalışması; the card is closed as done.
export async function markQuoteOutcome(headers: Headers, input: z.input<typeof quoteOutcomeInput>) {
  const actor = await requirePermission(headers, "crm.edit");
  const data = parseInput(quoteOutcomeInput, input);
  const c = await openCard(data.id);
  if (c.kind !== "teklif") throw new UserError("Bu kart bir teklif değil.");
  await db.transaction(async (tx) => {
    await tx.update(quote).set({ outcome: data.outcome, updatedAt: new Date() }).where(eq(quote.id, c.refId));
    await tx.update(deckCard).set({ status: "atlandi", skipReason: `sonuc:${data.outcome}`, decidedAt: new Date(), decidedBy: actor.userId }).where(eq(deckCard.id, c.id));
    if (c.customerId) await tx.insert(customerNote).values({ customerId: c.customerId, userId: actor.userId, body: `Teklif sonucu: ${quoteOutcomeLabels[data.outcome]} · ${c.name}` });
  });
}

// ---- "+ Geldi / aradı" ----

const visitInput = z.object({
  name: z.string().trim().min(2, { error: "Firma adı ya da telefon gerekli." }).max(200),
  contact: z.string().trim().max(200).default(""),
  message: z.string().trim().min(2, { error: "Ne istediğini yazın." }).max(2000),
  came: z.enum(["geldi", "aradi"], { error: "Geldi mi, aradı mı?" }),
  result: z.enum(["satildi", "yonlendirildi"], { error: "Satıldı mı, fabrikaya mı yönlendirildi?" }),
});
export type VisitInput = z.input<typeof visitInput>;

// Someone walked into or called the Karaköy shop. Sold: recorded and closed. Referred to the factory: a Talep that
// lands in the deck at once.
export async function addShopVisit(headers: Headers, input: VisitInput) {
  const actor = await requirePermission(headers, "crm.edit");
  const data = parseInput(visitInput, input);
  const phoneLike = /^[+\d][\d\s().-]{6,}$/.test(data.name);
  const sold = data.result === "satildi";
  const id = await db.transaction(async (tx) => {
    const [row] = await tx
      .insert(quoteRequest)
      .values({
        name: data.name,
        contact: data.contact || (phoneLike ? data.name : "mağazada alınmadı"),
        message: data.message,
        subject: sold ? "Mağazada satıldı" : "Fabrikaya yönlendirildi",
        channel: data.came === "geldi" ? "magaza" : "telefon",
        source: "karakoy",
        status: sold ? "kapandi" : "yeni",
        statusBy: sold ? actor.userId : null,
        statusAt: sold ? new Date() : null,
      })
      .returning({ id: quoteRequest.id });
    await logActivity(tx, { entity: "talep", entityId: row.id, label: data.name, action: "eklendi", detail: `Karaköy: ${sold ? "satıldı" : "fabrikaya yönlendirildi"}`, userId: actor.userId });
    return row.id;
  });
  if (!sold) await buildDeck(istanbulDate(new Date()));
  return id;
}

// ---- Haftanın özeti ----

const sameIstanbulDay = (a: Date, b: Date) => istanbulDate(a) === istanbulDate(b);

// The week from `monday` (inclusive) to the next Monday (exclusive), counted from the records.
export async function weeklyStats(monday: string): Promise<WeekStats> {
  const from = istanbulTimeOn(monday);
  const to = istanbulTimeOn(addDays(monday, 7));
  const [requests, quotes, cards] = await Promise.all([
    db.select({ createdAt: quoteRequest.createdAt, statusAt: quoteRequest.statusAt, status: quoteRequest.status }).from(quoteRequest).where(and(gte(quoteRequest.createdAt, from), lte(quoteRequest.createdAt, to))),
    db.select({ createdAt: quote.createdAt, sentOn: quote.sentOn }).from(quote).where(and(gte(quote.createdAt, from), lte(quote.createdAt, to))),
    db.select({ status: deckCard.status, customerId: deckCard.customerId, decidedAt: deckCard.decidedAt }).from(deckCard).where(and(inArray(deckCard.status, ["gonderildi", "arandi"]), gte(deckCard.decidedAt, from), lte(deckCard.decidedAt, to))),
  ]);
  const calls = cards.filter((c) => c.status === "arandi");
  const called = calls.filter((c) => c.customerId);
  const orders = called.length
    ? await db
        .select({ customerId: invoice.customerId, issuedOn: invoice.issuedOn })
        .from(invoice)
        .where(and(countedInvoice, ne(invoice.type, "IADE"), gte(invoice.issuedOn, monday), inArray(invoice.customerId, called.map((c) => c.customerId!))))
    : [];
  return {
    requests: requests.length,
    requestsSameDay: requests.filter((r) => r.status !== "yeni" && r.statusAt && sameIstanbulDay(r.statusAt, r.createdAt)).length,
    quotes: quotes.length,
    quotesSameDay: quotes.filter((q) => q.sentOn && q.sentOn === istanbulDate(q.createdAt)).length,
    calls: calls.length,
    callOrders: called.filter((c) => orders.some((o) => o.customerId === c.customerId && o.issuedOn > istanbulDate(c.decidedAt!) && o.issuedOn <= addDays(istanbulDate(c.decidedAt!), orderWithinDays))).length,
    emails: cards.filter((c) => c.status === "gonderildi").length,
  };
}

// The last whole week in sentences, with the week before it for comparison.
export async function weeklySalesSummary(today: string) {
  const monday = addDays(weekStart(today), -7);
  const [week, previous] = await Promise.all([weeklyStats(monday), weeklyStats(addDays(monday, -7))]);
  return { from: monday, to: addDays(monday, 6), sentences: weeklySentences(week, previous), week };
}

const weeklyKind = "satis_haftalik";

// Monday morning, from the daily cron: the week's sentences to the active admins who hold the Müşteri paneli.
export async function queueWeeklySalesSummary(now = new Date()) {
  const today = istanbulDate(now);
  const monday = weekStart(today);
  if (today !== monday || (await sentSince(weeklyKind, istanbulTimeOn(monday)))) return [];
  const recipients = (
    await db
      .selectDistinct({ email: user.email })
      .from(user)
      .innerJoin(userRole, and(eq(userRole.userId, user.id), eq(userRole.role, "admin")))
      .innerJoin(userPanel, and(eq(userPanel.userId, user.id), eq(userPanel.panel, "musteri")))
      .where(isNull(user.deactivatedAt))
  )
    .map((r) => r.email)
    .sort();
  const s = await weeklySalesSummary(today);
  const subject = `Haftanın satış özeti: ${s.from.slice(8, 10)}.${s.from.slice(5, 7)} – ${s.to.slice(8, 10)}.${s.to.slice(5, 7)}`;
  const body = [...s.sentences, "", `Deste: ${appUrl()}/satis`].join("\n");
  await db.insert(notification).values(
    recipients.length ? { createdAt: now, kind: weeklyKind, subject, body, recipients } : { createdAt: now, kind: weeklyKind, subject, body, recipients: [], status: "failed", lastError: "Alıcı yok: Müşteri paneli olan etkin yönetici bulunmuyor." },
  );
  return [weeklyKind];
}

// From Müşteriler: a Geri kazan card for each of these firms goes into today's deck, past the daily limit; a firm that
// already has an open card, or no way to be reached, is left out. Returns how many were dealt.
export async function dealForCustomers(headers: Headers, customerIds: string[], now = new Date(), client = anthropicClient()) {
  await requirePermission(headers, "crm.edit");
  const ids = [...new Set(customerIds)];
  if (!ids.length) return 0;
  const today = istanbulDate(now);
  const open = await db.select({ customerId: deckCard.customerId }).from(deckCard).where(and(eq(deckCard.status, "bekliyor"), inArray(deckCard.customerId, ids)));
  const busy = new Set(open.map((c) => c.customerId));
  const ctx = await loadContext(today);
  const candidates = geriKazanCards(ctx, new Set(ids.filter((id) => !busy.has(id))));
  if (!candidates.length) {
    if (busy.size) throw new UserError("Bu firmanın destede zaten açık bir kartı var.");
    throw new UserError("Bu firmaya ulaşılacak e-posta ya da telefon yok, ya da henüz faturası yok.");
  }
  const written = await Promise.all(candidates.map((c) => rewriteDraft(c, client)));
  const rows = await db
    .insert(deckCard)
    .values(written.map((c) => ({ ...c, subject: fillDraft(c.subject ?? "", { firm: c.name }), body: fillDraft(c.body ?? "", { firm: c.name }), forDay: today })))
    .onConflictDoNothing()
    .returning({ id: deckCard.id });
  return rows.length;
}

// For tests and the home page: how many cards wait today, without building.
export async function openCardCount() {
  const [row] = await db.select({ n: sql<number>`count(*)::int` }).from(deckCard).where(eq(deckCard.status, "bekliyor"));
  return row.n;
}

