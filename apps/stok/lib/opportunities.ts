import { and, asc, desc, eq, gte, ilike, inArray, isNotNull, isNull, ne, or, sql } from "drizzle-orm";
import { z } from "zod";
import { db, type Tx } from "../db";
import {
  customer,
  invoice,
  invoiceLine,
  lead,
  leadEvent,
  leadOpportunity,
  opportunityEvent,
  opportunitySource,
  product,
  quote,
  quoteRequest,
  salesCampaign,
  stockCheckStates,
  user,
  type StockCheckNote,
} from "../db/schema";
import { logActivity } from "./activity";
import { isUniqueViolation, isUuid, parseInput, UserError } from "./errors";
import { countedInvoice } from "./finance";
import { activeRestrictions, blockFirmIn, liftRestrictionIn, restrictionFor, type Restriction } from "./firm-restriction";
import { requirePermission } from "./guard";
import { normFirm } from "./lead-match";
import { getBalances } from "./ledger";
import { previewIntake, type IntakeRow, type LineRow, type PreviewRow } from "./opportunity-import";
import { blockReason, channels, closingOutcomes, customWork, customWorks, markets, outcomes, type Stage } from "./opportunity-labels";
import { codeMatch, familyByKey, familyMatches, familyOf, firmKey, firstQuestion, hostOf, makeDraft, subjectFor, type Family } from "./opportunity-text";
import { can, type Actor } from "./permissions";
import { unitLabels } from "./quantity";
import { istanbulDate, istanbulTimeOn } from "./time";

// Ürün fırsatları: for one product or product group in one market, which firms to talk to, why, and what happened.
// Looking never writes. The first draft, plan, contact, stock note or saved firm opens the campaign row.

// urun: one stock product · grup: every product of a category · ozel: a line wound to order (Özel trafo, Özel bobin), no stock product.
export type WorkKey = { kind: "urun"; productId: string } | { kind: "grup"; groupKey: string } | { kind: "ozel"; groupKey: string };
export type WorkKind = WorkKey["kind"];
export type Work = WorkKey & { market: string };

const marketInput = z.enum(markets).default("Türkiye");
const workInput = z
  .discriminatedUnion("kind", [
    z.object({ kind: z.literal("urun"), productId: z.uuid() }),
    z.object({ kind: z.literal("grup"), groupKey: z.string().trim().min(1).max(200) }),
    z.object({ kind: z.literal("ozel"), groupKey: z.enum(customWorks.map((w) => w.key) as [string, ...string[]]) }),
  ])
  .and(z.object({ market: marketInput }));
const requestId = z.string().trim().min(8).max(80);

// Opportunity being acted on: an existing row, or the Aday inside a work that has no row yet (the first write makes one).
const targetInput = z.union([z.object({ opportunityId: z.uuid() }), z.object({ leadId: z.uuid(), work: workInput })]);
type Target = z.infer<typeof targetInput>;

// ---------- catalogue ----------

export type CatalogProduct = { id: string; code: string; name: string; category: string; subCategory: string | null; manufacturer: string | null; manufacturerCode: string | null; productType: string | null; unit: keyof typeof unitLabels; sharedCode: boolean };
export type CatalogGroup = { key: string; title: string; count: number };

// The active catalogue, for the picker and the search. Groups are the categories of active products.
export async function catalogFor(headers: Headers): Promise<{ products: CatalogProduct[]; groups: CatalogGroup[] }> {
  await requirePermission(headers, "products.view");
  const rows = await db.select().from(product).where(isNull(product.archivedAt)).orderBy(asc(product.code));
  const codeCount = new Map<string, number>();
  for (const r of rows) if (r.manufacturerCode) codeCount.set(normCode(r.manufacturerCode), (codeCount.get(normCode(r.manufacturerCode)) ?? 0) + 1);
  const products = rows.map((r) => ({
    id: r.id,
    code: r.code,
    name: r.name,
    category: r.category,
    subCategory: r.subCategory,
    manufacturer: r.manufacturer,
    manufacturerCode: r.manufacturerCode,
    productType: r.productType,
    unit: r.unit,
    sharedCode: Boolean(r.manufacturerCode && (codeCount.get(normCode(r.manufacturerCode)) ?? 0) > 1),
  }));
  const groups = [...new Set(rows.map((r) => r.category))].sort((a, b) => a.localeCompare(b, "tr")).map((key) => ({ key, title: key, count: rows.filter((r) => r.category === key).length }));
  return { products, groups };
}
const normCode = (code: string) => code.replace(/[^\p{L}\p{N}]/gu, "").toLowerCase();

// The work's name and the products it covers; refuses an archived or unknown product and an empty group.
async function resolveWork(headers: Headers, raw: unknown) {
  const work = parseInput(workInput, raw);
  if (work.kind === "ozel") {
    const w = customWork(work.groupKey)!;
    return { work, name: w.title, product: null, products: [] as (typeof product.$inferSelect)[], family: familyByKey(w.family) };
  }
  if (work.kind === "urun") {
    const [p] = await db.select().from(product).where(eq(product.id, work.productId));
    if (!p) throw new UserError("Ürün bulunamadı.");
    if (p.archivedAt) throw new UserError("Bu ürün arşivde; fırsat çalışması açılamaz.");
    return { work, name: p.name, product: p, products: [p], family: familyOf(p) };
  }
  const products = await db.select().from(product).where(and(eq(product.category, work.groupKey), isNull(product.archivedAt)));
  if (!products.length) throw new UserError("Bu grupta aktif ürün yok.");
  return { work, name: work.groupKey, product: null, products, family: familyOf({ name: products[0].name, category: work.groupKey }) };
}
type Resolved = Awaited<ReturnType<typeof resolveWork>>;

async function findCampaign(tx: Tx | typeof db, work: Work) {
  const [row] = await tx
    .select()
    .from(salesCampaign)
    .where(and(work.kind === "urun" ? eq(salesCampaign.productId, work.productId) : eq(salesCampaign.groupKey, work.groupKey), eq(salesCampaign.market, work.market)));
  return row;
}

// The campaign row for a work, made on the first write. Concurrent first writes are settled by the unique index.
async function ensureCampaign(tx: Tx, r: Resolved, userId: string) {
  const found = await findCampaign(tx, r.work);
  if (found) return found;
  try {
    const [row] = await tx
      .insert(salesCampaign)
      .values({ name: r.name, kind: r.work.kind, productId: r.work.kind === "urun" ? r.work.productId : null, groupKey: r.work.kind === "urun" ? null : r.work.groupKey, market: r.work.market, createdBy: userId })
      .returning();
    return row;
  } catch (error) {
    if (isUniqueViolation(error, "sales_campaign_product_market_idx") || isUniqueViolation(error, "sales_campaign_group_market_idx")) return (await findCampaign(tx, r.work))!;
    throw error;
  }
}

// ---------- the board ----------

export type LinkView = { title: string; url: string; date?: string };
export type EventView = { id: string; action: string; note: string | null; channel: string | null; outcome: string | null; contactAt: string | null; followUpOn: string | null; recordedAt: string; who: string | null; source: string };
export type RowView = {
  key: string; // opportunity id, or "lead:<id>" before the first write
  opportunityId: string | null;
  leadId: string;
  name: string;
  domain: string | null;
  website: string | null;
  signal: string;
  rank: number;
  why: string;
  question: string;
  links: LinkView[];
  contact: { email?: string; phone?: string };
  stage: Stage;
  approved: boolean;
  subject: string;
  draftBody: string;
  draftVersion: number;
  version: number;
  followUpOn: string | null;
  planNote: string | null;
  lastContact: { at: string; channel: string; outcome: string } | null;
  closeReason: string | null;
  closedByRestriction: boolean;
  restricted: { id: string } | null;
  lockedReason: string | null; // "Müşteri oldu" or "Arşivde": out of the active work, history kept
  otherOpenWork: number; // this firm's open drafts and follow-ups in other campaigns
};
export type ReferenceView =
  | { kind: "alim"; id: string; name: string; lastSoldOn: string; invoices: number; href: string; why: string }
  | { kind: "talep"; id: string; name: string; status: string; createdAt: string; match: "kod" | "seri" | "aile"; href: string; why: string; open: boolean }
  | { kind: "teklif"; id: string; name: string; createdAt: string; href: string; why: string };
export type SourceState = { kind: "alim" | "talep" | "aday" | "teklif"; state: "ok" | "erisim_yok"; count: number; scannedAt: string };
export type StockView = { state: "ok"; lines: { name: string; available: string }[]; unit: string; total: string; companyTotal: boolean } | { state: "erisim_yok" } | { state: "grup" } | { state: "ozel" };
export type WorkView = { kind: WorkKind; productId: string | null; groupKey: string | null; market: string; name: string; code: string | null; manufacturerCode: string | null; manufacturer: string | null; category: string; family: Family; sharedCode: boolean; productCount: number };
export type Board = {
  work: WorkView;
  campaign: { id: string; stockNote: StockCheckNote | null } | null;
  rows: RowView[];
  references: ReferenceView[];
  sources: SourceState[];
  stock: StockView;
  restrictions: { id: string; name: string; domain: string | null; leadId: string | null }[];
  canEdit: boolean;
  canFinance: boolean;
};

const signalOrder: Record<string, number> = { ayni_kod: 0, kod: 0, fazla_stok: 1, olcu: 2, seri: 3, aile: 4, filtre: 5, komponent: 5, cihaz: 5, aday: 6, uyusmazlik: 7, elle: 8 };
export const rowOrder = (a: { signal: string; rank: number; leadId: string }, b: { signal: string; rank: number; leadId: string }) =>
  (signalOrder[a.signal] ?? 5) - (signalOrder[b.signal] ?? 5) || (a.rank || 1e9) - (b.rank || 1e9) || a.leadId.localeCompare(b.leadId);

const leadKey = (l: { name: string; website: string | null }) => firmKey(l.name, l.website);

// Everything the screen shows for one work. Each source is read under its own permission; one that can't be read says so
// instead of looking empty. Nothing is written.
export async function loadBoard(headers: Headers, rawWork: unknown): Promise<Board> {
  const actor = await requirePermission(headers, "crm.view");
  await requirePermission(headers, "products.view");
  const r = await resolveWork(headers, rawWork);
  const { work, products } = r;
  const productIds = products.map((p) => p.id);
  const now = new Date().toISOString();
  const [campaign, restrictions, leadRows] = await Promise.all([findCampaign(db, work), activeRestrictions(), db.select().from(lead)]);

  // Persisted opportunities of this campaign.
  const opps = campaign ? await db.select().from(leadOpportunity).where(eq(leadOpportunity.campaignId, campaign.id)) : [];
  const oppIds = opps.map((o) => o.id);
  const sources = oppIds.length ? await db.select().from(opportunitySource).where(inArray(opportunitySource.opportunityId, oppIds)).orderBy(asc(opportunitySource.rank), asc(opportunitySource.addedAt)) : [];
  const leadsById = new Map(leadRows.map((l) => [l.id, l]));

  // This firm's open work elsewhere, to warn before a second contact.
  const openElsewhere = await db
    .select({ leadId: leadOpportunity.leadId, n: sql<number>`count(*)::int` })
    .from(leadOpportunity)
    .where(and(inArray(leadOpportunity.stage, ["taslak", "takip"]), campaign ? ne(leadOpportunity.campaignId, campaign.id) : sql`true`))
    .groupBy(leadOpportunity.leadId);
  const elsewhere = new Map(openElsewhere.map((o) => [o.leadId, o.n]));

  const rows: RowView[] = [];
  for (const o of opps) {
    const l = leadsById.get(o.leadId);
    if (!l) continue;
    const own = sources.filter((s) => s.opportunityId === o.id);
    const best = own[0];
    const restricted = restrictionFor(leadKey(l), restrictions);
    const lockedReason = l.customerId ? "Müşteri oldu" : l.archivedAt ? "Arşivde" : null;
    rows.push({
      key: o.id,
      opportunityId: o.id,
      leadId: l.id,
      name: l.name,
      domain: hostOf(l.website) || null,
      website: l.website,
      signal: o.signal,
      rank: o.rank,
      why: best?.why ?? l.why ?? "",
      question: o.question,
      links: own.flatMap((s) => s.links),
      contact: { ...(l.contact.email && { email: l.contact.email }), ...(l.contact.phone && { phone: l.contact.phone }) },
      stage: restricted || lockedReason ? "kapali" : o.stage,
      approved: !restricted && o.approvedVersion !== null && o.approvedVersion === o.draftVersion,
      subject: restricted ? "" : (o.subject ?? ""),
      draftBody: restricted ? "" : (o.draftBody ?? ""),
      draftVersion: o.draftVersion,
      version: o.version,
      followUpOn: o.followUpOn,
      planNote: o.planNote,
      lastContact: o.lastContactAt ? { at: o.lastContactAt.toISOString(), channel: o.lastContactChannel ?? "", outcome: o.lastOutcome ?? "" } : null,
      closeReason: restricted ? blockReason : (o.closeReason ?? lockedReason),
      closedByRestriction: o.closedByRestriction,
      restricted: restricted ? { id: restricted.id } : null,
      lockedReason,
      otherOpenWork: elsewhere.get(l.id) ?? 0,
    });
  }

  // Adaylar not yet in this campaign whose research names the product or its family: a sales hint, not a buyer.
  const inCampaign = new Set(opps.map((o) => o.leadId));
  const terms = { codes: products.flatMap((p) => [p.manufacturerCode, p.code]).filter((c): c is string => Boolean(c)), family: r.family };
  let leadHits = 0;
  for (const l of leadRows) {
    if (inCampaign.has(l.id) || l.customerId || l.archivedAt) continue;
    const restricted = restrictionFor(leadKey(l), restrictions);
    if (restricted) continue;
    const hit = leadMatch(l, terms);
    if (!hit) continue;
    leadHits++;
    rows.push({
      key: `lead:${l.id}`,
      opportunityId: null,
      leadId: l.id,
      name: l.name,
      domain: hostOf(l.website) || null,
      website: l.website,
      signal: hit.signal,
      rank: 0,
      why: hit.why,
      question: firstQuestion(r.product, r.product ? null : r.name, hit.signal, r.family),
      links: hit.links,
      contact: { ...(l.contact.email && { email: l.contact.email }), ...(l.contact.phone && { phone: l.contact.phone }) },
      stage: "incele",
      approved: false,
      subject: "",
      draftBody: "",
      draftVersion: 0,
      version: 0,
      followUpOn: null,
      planNote: null,
      lastContact: null,
      closeReason: null,
      closedByRestriction: false,
      restricted: null,
      lockedReason: null,
      otherOpenWork: elsewhere.get(l.id) ?? 0,
    });
  }
  rows.sort(rowOrder);

  // References: records that already exist elsewhere; each opens its own screen.
  const references: ReferenceView[] = [];
  const states: SourceState[] = [{ kind: "aday", state: "ok", count: leadHits, scannedAt: now }];
  // An Özel trafo line is grouped as such when the invoice is read; a wound bobin lands in "Bobin ve filtre" with sargı/bobin in its text.
  const lineMatch =
    work.kind === "ozel"
      ? work.groupKey === "ozel:trafo"
        ? eq(invoiceLine.productGroup, "Özel trafo")
        : and(eq(invoiceLine.productGroup, "Bobin ve filtre"), or(ilike(invoiceLine.description, "%sarg%"), ilike(invoiceLine.description, "%bobin%")))
      : inArray(invoiceLine.productId, productIds);
  const buyers = await db
    .select({ id: customer.id, name: customer.name, lastSoldOn: sql<string>`max(${invoice.issuedOn})::text`, invoices: sql<number>`count(distinct ${invoice.id})::int` })
    .from(invoiceLine)
    .innerJoin(invoice, eq(invoice.id, invoiceLine.invoiceId))
    .innerJoin(customer, eq(customer.id, invoice.customerId))
    .where(and(lineMatch, countedInvoice, ne(invoice.type, "IADE"), isNull(customer.archivedAt)))
    .groupBy(customer.id, customer.name);
  const lineText = work.kind === "urun" ? "aynı ürün" : work.kind === "grup" ? "gruptan bir ürün" : `özel yapım ${r.name.toLocaleLowerCase("tr")} satırı`;
  for (const b of buyers) {
    if (restrictionFor(firmKey(b.name), restrictions)) continue;
    references.push({ kind: "alim", id: b.id, name: b.name, lastSoldOn: b.lastSoldOn, invoices: b.invoices, href: `/musteriler?secili=${b.id}`, why: `Onaylanmış faturada ${lineText} var. Son satış ${b.lastSoldOn.split("-").reverse().join(".")}, ${b.invoices} fatura. Mevcut müşteri: tekrar aday yapılmaz.` });
  }
  states.push({ kind: "alim", state: "ok", count: buyers.length, scannedAt: now });

  const requests = await db.select().from(quoteRequest).orderBy(desc(quoteRequest.createdAt));
  let requestHits = 0;
  for (const q of requests) {
    const m = requestMatch(q, terms);
    if (!m) continue;
    if (restrictionFor(firmKey(q.name), restrictions)) continue;
    requestHits++;
    references.push({ kind: "talep", id: q.id, name: q.name, status: q.status, createdAt: q.createdAt.toISOString(), match: m.match, open: q.status === "yeni", href: `/musteriler/talepler`, why: m.why });
  }
  states.push({ kind: "talep", state: "ok", count: requestHits, scannedAt: now });

  const canFinance = can(actor, "finance.view");
  if (canFinance) {
    const quoteRows = await db
      .select({ id: quote.id, customer: quote.customer, title: quote.title, createdAt: quote.createdAt })
      .from(quote)
      .where(work.kind === "ozel" ? isNull(quote.productId) : inArray(quote.productId, productIds))
      .orderBy(desc(quote.createdAt));
    const quotes = work.kind === "ozel" ? quoteRows.filter((q) => familyMatches(r.family, q.title)) : quoteRows;
    for (const q of quotes) {
      if (q.customer && restrictionFor(firmKey(q.customer), restrictions)) continue;
      references.push({ kind: "teklif", id: q.id, name: q.customer ?? "Firma yazılmamış", createdAt: q.createdAt.toISOString(), href: "/finans/fiyat-hesapla", why: `Fiyat çalışması ${work.kind === "ozel" ? `“${q.title}” adıyla` : "bu ürün için"} yapılmış. Firma adı serbest metin; bağ onay bekler. Teklif satış sayılmaz.` });
    }
    states.push({ kind: "teklif", state: "ok", count: quotes.length, scannedAt: now });
  } else states.push({ kind: "teklif", state: "erisim_yok", count: 0, scannedAt: now });

  const stock = await stockFor(headers, actor, r);
  const p = r.product;
  return {
    work: {
      kind: work.kind,
      productId: p?.id ?? null,
      groupKey: work.kind === "urun" ? null : work.groupKey,
      market: work.market,
      name: r.name,
      code: p?.code ?? null,
      manufacturerCode: p?.manufacturerCode ?? null,
      manufacturer: p?.manufacturer ?? null,
      category: p?.category ?? r.name,
      family: r.family,
      sharedCode: Boolean(p?.manufacturerCode && products.length === 1 && (await db.select({ id: product.id }).from(product).where(and(ne(product.id, p.id), isNull(product.archivedAt), sql`regexp_replace(lower(${product.manufacturerCode}), '[^a-z0-9]', '', 'g') = ${normCode(p.manufacturerCode!)}`))).length > 0),
      productCount: products.length,
    },
    campaign: campaign ? { id: campaign.id, stockNote: campaign.stockNote } : null,
    rows,
    references,
    sources: states,
    stock,
    restrictions: restrictions.map((x) => ({ id: x.id, name: leadRows.find((l) => l.id === x.leadId)?.name ?? x.normName, domain: x.domain, leadId: x.leadId })),
    canEdit: can(actor, "crm.edit"),
    canFinance,
  };
}

type Terms = { codes: string[]; family: Family };

// A lead's research or notes name the exact code (kod), the base code (seri) or only the family (aile).
function leadMatch(l: typeof lead.$inferSelect, terms: Terms): { signal: string; why: string; links: LinkView[] } | null {
  const research = [l.siteResearch, l.deepResearch].filter(Boolean) as NonNullable<typeof l.siteResearch>[];
  const texts = [l.why ?? "", l.sector ?? "", ...research.flatMap((x) => [x.summary, ...x.points, ...x.productLines, ...x.sources.map((s) => `${s.title} ${s.summary ?? ""}`)])];
  const links: LinkView[] = research.flatMap((x) => x.sources.map((s) => ({ title: s.title || s.url, url: s.url, ...(s.date && { date: s.date }) })));
  const joined = texts.join("\n");
  for (const code of terms.codes) {
    const m = codeMatch(joined, code);
    if (m === "kod") return { signal: "kod", why: `Aday araştırmasında ${code} kodu açıkça geçiyor. Güncel alım ihtiyacı sorulmalı; kaynak alım kanıtı değil.`, links };
    if (m === "seri") return { signal: "seri", why: `Aday araştırmasında ${code} serisinin temel kodu geçiyor. Tam kod ve son ek teyit edilmedi.`, links };
  }
  const familyWords = terms.family.term.toLocaleLowerCase("tr").split(/\s+/).filter((w) => w.length > 2);
  const lower = joined.toLocaleLowerCase("tr");
  const familyHit = terms.family.match ? familyMatches(terms.family, lower) : familyWords.length > 0 && familyWords.every((w) => lower.includes(w));
  if (familyHit) return { signal: "aile", why: `Aday araştırması ${terms.family.title.toLocaleLowerCase("tr")} ile ilgili bir ürün hattından söz ediyor. Sektörel benzerlik alım kanıtı değildir.`, links };
  return null;
}

// A request names the product by its code field, or writes the exact code in its subject or message.
function requestMatch(q: typeof quoteRequest.$inferSelect, terms: Terms): { match: "kod" | "seri" | "aile"; why: string } | null {
  const text = `${q.productCode ?? ""} ${q.subject ?? ""} ${q.message}`;
  for (const code of terms.codes) {
    const m = codeMatch(text, code);
    if (m === "kod") return { match: "kod", why: `Talepte ${code} tam kodu geçiyor. Yazan kişi veya firma adı doğrulanmalı; önce bu talebe yanıt verilir.` };
    if (m === "seri") return { match: "seri", why: `Talepte ${code} serisinin temel kodu geçiyor. Son ek teyit edilmedi.` };
  }
  return null;
}

// Available stock in the Lokasyon this person may see; never summed across a group's different products.
async function stockFor(headers: Headers, actor: Actor, r: Resolved): Promise<StockView> {
  if (r.work.kind === "grup") return { state: "grup" };
  if (r.work.kind === "ozel") return { state: "ozel" };
  const anyStock = can(actor, "stock.view") || actor.lokasyonIds.some((id) => can(actor, "stock.view", id));
  if (!anyStock) return { state: "erisim_yok" };
  const b = await getBalances(headers, r.work.productId);
  if (!b.lokasyon.length) return { state: "erisim_yok" };
  return { state: "ok", lines: b.lokasyon.map((l) => ({ name: l.name, available: l.available })), unit: unitLabels[r.product!.unit], total: b.total.available, companyTotal: b.isCompanyTotal };
}

// ---------- writes ----------

type Locked = { o: typeof leadOpportunity.$inferSelect; l: typeof lead.$inferSelect; campaign: typeof salesCampaign.$inferSelect };

// Finds or makes the opportunity for a target and locks it for this write; refuses a blocked, archived or converted firm.
async function lockTarget(tx: Tx, headers: Headers, target: Target, actor: { userId: string }, signalIfNew = "aday"): Promise<Locked> {
  let o: typeof leadOpportunity.$inferSelect | undefined;
  let campaign: typeof salesCampaign.$inferSelect;
  if ("opportunityId" in target) {
    [o] = await tx.select().from(leadOpportunity).where(eq(leadOpportunity.id, target.opportunityId)).for("update");
    if (!o) throw new UserError("Fırsat bulunamadı.");
    [campaign] = await tx.select().from(salesCampaign).where(eq(salesCampaign.id, o.campaignId));
  } else {
    const r = await resolveWork(headers, target.work);
    campaign = await ensureCampaign(tx, r, actor.userId);
    [o] = await tx.select().from(leadOpportunity).where(and(eq(leadOpportunity.campaignId, campaign.id), eq(leadOpportunity.leadId, target.leadId))).for("update");
    if (!o) {
      const [l] = await tx.select().from(lead).where(eq(lead.id, target.leadId));
      if (!l) throw new UserError("Aday bulunamadı.");
      try {
        [o] = await tx
          .insert(leadOpportunity)
          .values({ campaignId: campaign.id, leadId: l.id, signal: signalIfNew, question: firstQuestion(r.product, r.product ? null : r.name, signalIfNew, r.family), updatedBy: actor.userId })
          .returning();
      } catch (error) {
        if (!isUniqueViolation(error, "lead_opportunity_campaign_lead_idx")) throw error;
        [o] = await tx.select().from(leadOpportunity).where(and(eq(leadOpportunity.campaignId, campaign.id), eq(leadOpportunity.leadId, target.leadId))).for("update");
      }
    }
  }
  const [l] = await tx.select().from(lead).where(eq(lead.id, o.leadId));
  if (l.customerId) throw new UserError("Bu aday müşteri oldu; müşteri kartından devam edin.");
  if (l.archivedAt) throw new UserError("Bu aday arşivde.");
  if (restrictionFor(leadKey(l), await activeRestrictions(tx))) throw new UserError("Bu firmayla bilgi paylaşımı kapalı (Rakip).");
  return { o, l, campaign };
}

// The same click twice writes once: the second insert of the event is refused and the first result stands.
async function recordEvent(tx: Tx, values: typeof opportunityEvent.$inferInsert) {
  try {
    await tx.insert(opportunityEvent).values(values);
    return true;
  } catch (error) {
    if (isUniqueViolation(error, "opportunity_event_request_idx")) return false;
    throw error;
  }
}

function checkVersion(o: typeof leadOpportunity.$inferSelect, expected: number | undefined) {
  if (expected !== undefined && expected !== 0 && expected !== o.version) throw new UserError("Bu kayıt başka bir yerde değişti. Sayfayı yenileyip tekrar deneyin.");
}

const bump = (o: typeof leadOpportunity.$inferSelect, userId: string) => ({ version: o.version + 1, updatedAt: new Date(), updatedBy: userId });

const draftInput = z.object({ target: targetInput, requestId, expectedVersion: z.number().int().optional(), subject: z.string().trim().max(160).optional(), body: z.string().trim().max(1600).optional() });

// "Taslak hazırla" / saving edits: opens the template when there is none, keeps the text otherwise. Any change to the text
// drops the approval. A follow-up that is already planned keeps its day.
export async function saveDraft(headers: Headers, input: z.input<typeof draftInput>) {
  const actor = await requirePermission(headers, "crm.edit");
  const data = parseInput(draftInput, input);
  return db.transaction(async (tx) => {
    const { o, campaign } = await lockTarget(tx, headers, data.target, actor);
    checkVersion(o, data.expectedVersion);
    const subject = data.subject ?? o.subject ?? subjectFor(campaign.name);
    const body = data.body ?? o.draftBody ?? makeDraft(o.question);
    const changed = subject !== (o.subject ?? "") || body !== (o.draftBody ?? "");
    const toStage: Stage = o.stage === "incele" ? "taslak" : o.stage;
    if (o.stage === "kapali") throw new UserError("Kapalı fırsatta taslak hazırlanamaz. Önce incelemeye geri alın.");
    const fresh = await recordEvent(tx, { opportunityId: o.id, userId: actor.userId, requestId: data.requestId, action: "taslak", fromStage: o.stage, toStage, version: o.version + 1, note: changed && o.draftBody ? "Taslak düzenlendi · Onay kalktı." : "Taslak hazırlandı." });
    if (!fresh) return { id: o.id, version: o.version };
    await tx
      .update(leadOpportunity)
      .set({ subject, draftBody: body, draftVersion: changed || !o.draftBody ? o.draftVersion + 1 : o.draftVersion, approvedVersion: changed ? null : o.approvedVersion, approvedBy: changed ? null : o.approvedBy, approvedAt: changed ? null : o.approvedAt, stage: toStage, ...bump(o, actor.userId) })
      .where(eq(leadOpportunity.id, o.id));
    return { id: o.id, version: o.version + 1 };
  });
}

const approveInput = z.object({ opportunityId: z.uuid(), requestId, expectedVersion: z.number().int(), subject: z.string().trim().min(1, { error: "Konu boş olamaz." }).max(160), body: z.string().trim().min(1, { error: "Metin boş olamaz." }).max(1600), checked: z.literal(true, { error: "Önce kontrol kutusunu işaretleyin." }) });

// "Metni onayla": approves exactly this subject and body. Approval sends nothing and counts as no contact.
export async function approveDraft(headers: Headers, input: z.input<typeof approveInput>) {
  const actor = await requirePermission(headers, "crm.edit");
  const data = parseInput(approveInput, input);
  return db.transaction(async (tx) => {
    const { o } = await lockTarget(tx, headers, { opportunityId: data.opportunityId }, actor);
    checkVersion(o, data.expectedVersion);
    if (o.stage === "kapali") throw new UserError("Kapalı fırsatta metin onaylanamaz.");
    const changed = data.subject !== (o.subject ?? "") || data.body !== (o.draftBody ?? "");
    const draftVersion = changed ? o.draftVersion + 1 : o.draftVersion;
    const fresh = await recordEvent(tx, { opportunityId: o.id, userId: actor.userId, requestId: data.requestId, action: "onay", fromStage: o.stage, toStage: o.stage === "incele" ? "taslak" : o.stage, version: o.version + 1, note: "Metin onaylandı. Gönderim yapılmadı." });
    if (!fresh) return { id: o.id, version: o.version };
    await tx
      .update(leadOpportunity)
      .set({ subject: data.subject, draftBody: data.body, draftVersion, approvedVersion: draftVersion, approvedBy: actor.userId, approvedAt: new Date(), stage: o.stage === "incele" ? "taslak" : o.stage, ...bump(o, actor.userId) })
      .where(eq(leadOpportunity.id, o.id));
    return { id: o.id, version: o.version + 1 };
  });
}

const simpleInput = z.object({ opportunityId: z.uuid(), requestId, expectedVersion: z.number().int().optional() });

// "Düzenle" on an approved text: the approval is withdrawn, the text stays.
export async function withdrawApproval(headers: Headers, input: z.input<typeof simpleInput>) {
  const actor = await requirePermission(headers, "crm.edit");
  const data = parseInput(simpleInput, input);
  return db.transaction(async (tx) => {
    const { o } = await lockTarget(tx, headers, { opportunityId: data.opportunityId }, actor);
    checkVersion(o, data.expectedVersion);
    const fresh = await recordEvent(tx, { opportunityId: o.id, userId: actor.userId, requestId: data.requestId, action: "onay_kalkti", version: o.version + 1, note: "Metin düzenlemeye açıldı · Onay kalktı." });
    if (!fresh) return { id: o.id, version: o.version };
    await tx.update(leadOpportunity).set({ approvedVersion: null, approvedBy: null, approvedAt: null, ...bump(o, actor.userId) }).where(eq(leadOpportunity.id, o.id));
    return { id: o.id, version: o.version + 1 };
  });
}

// "İncelemeye al" from a draft, and "İncelemeye geri al" from a closed one. Each reopened firm is checked against the
// restriction again; old text and dates are kept but never re-activated.
export async function returnToReview(headers: Headers, input: z.input<typeof simpleInput>) {
  const actor = await requirePermission(headers, "crm.edit");
  const data = parseInput(simpleInput, input);
  return db.transaction(async (tx) => {
    const { o } = await lockTarget(tx, headers, { opportunityId: data.opportunityId }, actor);
    checkVersion(o, data.expectedVersion);
    const fresh = await recordEvent(tx, { opportunityId: o.id, userId: actor.userId, requestId: data.requestId, action: o.stage === "kapali" ? "yeniden_acildi" : "inceleme", fromStage: o.stage, toStage: "incele", version: o.version + 1, note: o.stage === "kapali" ? "Tekrar incelemeye alındı." : "İncelemeye alındı." });
    if (!fresh) return { id: o.id, version: o.version };
    await tx
      .update(leadOpportunity)
      .set({ stage: "incele", closeReason: null, closedByRestriction: false, followUpOn: null, planNote: null, approvedVersion: null, approvedBy: null, approvedAt: null, ...bump(o, actor.userId) })
      .where(eq(leadOpportunity.id, o.id));
    return { id: o.id, version: o.version + 1 };
  });
}

const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, { error: "Tarih geçersiz." });
const contactInput = z.object({
  target: targetInput,
  requestId,
  expectedVersion: z.number().int().optional(),
  channel: z.enum(channels, { error: "Kanal seçin." }),
  at: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, { error: "Görüşme zamanı geçersiz." }), // Istanbul wall time
  outcome: z.enum(outcomes, { error: "Sonuç seçin." }),
  followUpOn: day.optional().or(z.literal("")),
  note: z.string().trim().max(400).default(""),
  declared: z.boolean().default(false), // "Gmail’den gönderdim": the person's own statement, kept as such
});

// "Görüştüm, sonucu ekle": a contact that really happened, over one of four channels, with its result. A future time is
// refused; an outcome that keeps the firm open needs a follow-up day from today on; a closing outcome closes this
// opportunity only. No draft or approval is needed first. Nothing is sent and no sale, quote or stock move is made.
export async function recordContact(headers: Headers, input: z.input<typeof contactInput>) {
  const actor = await requirePermission(headers, "crm.edit");
  const data = parseInput(contactInput, input);
  const at = istanbulTimeOn(data.at.slice(0, 10), `${data.at.slice(11)}:00`);
  if (Number.isNaN(at.getTime())) throw new UserError("Görüşme zamanı geçersiz.");
  if (at.getTime() > Date.now() + 60_000) throw new UserError("Görüşme zamanı gelecekte olamaz.");
  const today = istanbulDate(new Date());
  const closes = closingOutcomes.includes(data.outcome);
  const followUpOn = closes ? null : data.followUpOn || null;
  if (!closes && !followUpOn) throw new UserError("Bu sonuç için takip tarihi gerekli.");
  if (followUpOn && followUpOn < today) throw new UserError("Takip tarihi bugün veya sonrası olmalı.");
  if (data.declared && data.channel !== "eposta") throw new UserError("Gmail beyanı yalnızca e-posta kanalıyla kaydedilir.");
  return db.transaction(async (tx) => {
    const { o } = await lockTarget(tx, headers, data.target, actor);
    checkVersion(o, data.expectedVersion);
    if (o.stage === "kapali") throw new UserError("Kapalı fırsata görüşme eklenemez. Önce incelemeye geri alın.");
    if (data.declared) {
      if (o.approvedVersion === null || o.approvedVersion !== o.draftVersion) throw new UserError("Gmail beyanı için onaylı bir metin gerekli.");
      const [earlier] = await tx.select({ id: opportunityEvent.id }).from(opportunityEvent).where(and(eq(opportunityEvent.opportunityId, o.id), eq(opportunityEvent.action, "gmail_beyani"), eq(opportunityEvent.version, o.draftVersion)));
      if (earlier) throw new UserError("Bu metnin gönderimi zaten kaydedildi.");
    }
    const toStage: Stage = closes ? "kapali" : "takip";
    const fresh = await recordEvent(tx, {
      opportunityId: o.id,
      userId: actor.userId,
      requestId: data.requestId,
      action: data.declared ? "gmail_beyani" : "gorusme",
      fromStage: o.stage,
      toStage,
      version: data.declared ? o.draftVersion : o.version + 1,
      channel: data.channel,
      outcome: data.outcome,
      contactAt: at,
      recordSource: data.declared ? "kullanici_beyani" : "kullanici",
      followUpOn,
      note: data.note || null,
    });
    if (!fresh) return { id: o.id, version: o.version };
    const newer = !o.lastContactAt || o.lastContactAt.getTime() <= at.getTime();
    await tx
      .update(leadOpportunity)
      .set({
        stage: toStage,
        followUpOn,
        planNote: null,
        closeReason: closes ? data.outcome : null,
        ...(newer && { lastContactAt: at, lastContactChannel: data.channel, lastOutcome: data.outcome }),
        ...(closes && { approvedVersion: null, approvedBy: null, approvedAt: null }),
        ...bump(o, actor.userId),
      })
      .where(eq(leadOpportunity.id, o.id));
    return { id: o.id, version: o.version + 1 };
  });
}

const planInput = z.object({ target: targetInput, requestId, expectedVersion: z.number().int().optional(), on: day, note: z.string().trim().max(400).default("") });

// "Takip planla" / "Takibi düzenle": a day to look again, with an optional note. It never counts as a contact and
// changes neither the last contact nor its outcome; changing the day updates the same work.
export async function planFollowUp(headers: Headers, input: z.input<typeof planInput>) {
  const actor = await requirePermission(headers, "crm.edit");
  const data = parseInput(planInput, input);
  if (data.on < istanbulDate(new Date())) throw new UserError("Takip tarihi bugün veya sonrası olmalı.");
  return db.transaction(async (tx) => {
    const { o } = await lockTarget(tx, headers, data.target, actor);
    checkVersion(o, data.expectedVersion);
    if (o.stage === "kapali") throw new UserError("Kapalı fırsata takip planlanamaz. Önce incelemeye geri alın.");
    const fresh = await recordEvent(tx, { opportunityId: o.id, userId: actor.userId, requestId: data.requestId, action: "plan", fromStage: o.stage, toStage: "takip", version: o.version + 1, followUpOn: data.on, note: data.note || null });
    if (!fresh) return { id: o.id, version: o.version };
    await tx.update(leadOpportunity).set({ stage: "takip", followUpOn: data.on, planNote: data.note || null, ...bump(o, actor.userId) }).where(eq(leadOpportunity.id, o.id));
    return { id: o.id, version: o.version + 1 };
  });
}

const closeInput = z.object({ target: targetInput, requestId, expectedVersion: z.number().int().optional(), reason: z.string().trim().min(1, { error: "Gerekçe gerekli." }).max(150) });

// "Uygun değil" with a product-level reason: closes this opportunity only. The competitor reason goes through blockFirm.
export async function closeOpportunity(headers: Headers, input: z.input<typeof closeInput>) {
  const actor = await requirePermission(headers, "crm.edit");
  const data = parseInput(closeInput, input);
  if (data.reason === blockReason) throw new UserError("Rakip gerekçesi firma genelinde uygulanır; firma engelini kullanın.");
  return db.transaction(async (tx) => {
    const { o } = await lockTarget(tx, headers, data.target, actor);
    checkVersion(o, data.expectedVersion);
    if (o.stage === "kapali") throw new UserError("Bu fırsat zaten kapalı.");
    const fresh = await recordEvent(tx, { opportunityId: o.id, userId: actor.userId, requestId: data.requestId, action: "kapandi", fromStage: o.stage, toStage: "kapali", version: o.version + 1, note: `${data.reason} · Yalnızca bu çalışma kapatıldı.` });
    if (!fresh) return { id: o.id, version: o.version };
    await tx
      .update(leadOpportunity)
      .set({ stage: "kapali", closeReason: data.reason, closedByRestriction: false, followUpOn: null, planNote: null, approvedVersion: null, approvedBy: null, approvedAt: null, ...bump(o, actor.userId) })
      .where(eq(leadOpportunity.id, o.id));
    return { id: o.id, version: o.version + 1 };
  });
}

const blockInput = z.object({ leadId: z.uuid().optional(), customerId: z.uuid().optional(), requestId, confirmed: z.boolean() });

// "Rakip · Bilgi paylaşma": firm-wide, every product, group and market. Needs the Müşteri panel's edit level, which only
// an admin can hold; the person's explicit confirmation is required and checked on the server.
export async function blockFirm(headers: Headers, input: z.input<typeof blockInput>) {
  const actor = await requirePermission(headers, "crm.edit");
  if (!actor.roles.includes("admin")) throw new UserError("Firma engeli için yönetici yetkisi gerekli.");
  const data = parseInput(blockInput, input);
  return db.transaction((tx) => blockFirmIn(tx, data, actor));
}

const liftInput = z.object({ restrictionId: z.uuid(), requestId, confirmed: z.boolean() });

export async function liftRestriction(headers: Headers, input: z.input<typeof liftInput>) {
  const actor = await requirePermission(headers, "crm.edit");
  if (!actor.roles.includes("admin")) throw new UserError("Engeli kaldırmak için yönetici yetkisi gerekli.");
  const data = parseInput(liftInput, input);
  return db.transaction((tx) => liftRestrictionIn(tx, data, actor));
}

// How many open drafts and follow-ups the firm has, for the warning before a firm-wide block.
export async function openWorkOfFirm(headers: Headers, leadId: string) {
  await requirePermission(headers, "crm.view");
  const [l] = await db.select().from(lead).where(eq(lead.id, leadId));
  if (!l) return 0;
  const key = leadKey(l);
  const leads = (await db.select({ id: lead.id, name: lead.name, website: lead.website }).from(lead)).filter((x) => firmKey(x.name, x.website).normName === key.normName || (key.domain && hostOf(x.website) === key.domain));
  if (!leads.length) return 0;
  const [row] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(leadOpportunity)
    .where(and(inArray(leadOpportunity.leadId, leads.map((x) => x.id)), ne(leadOpportunity.stage, "kapali")));
  return row.n;
}

const stockNoteInput = z.object({ work: workInput, state: z.enum(stockCheckStates, { error: "Durum seçin." }), note: z.string().trim().max(450).default("") });

// The Stok panel's check note for this work: a person's note, kept apart from the ledger, which it never changes.
export async function saveStockNote(headers: Headers, input: z.input<typeof stockNoteInput>) {
  const actor = await requirePermission(headers, "crm.edit");
  const data = parseInput(stockNoteInput, input);
  const r = await resolveWork(headers, data.work);
  await db.transaction(async (tx) => {
    const c = await ensureCampaign(tx, r, actor.userId);
    const note: StockCheckNote = { state: data.state, note: data.note, by: actor.userId, at: new Date().toISOString() };
    await tx.update(salesCampaign).set({ stockNote: note }).where(eq(salesCampaign.id, c.id));
  });
}

// ---------- reading one row's text and history ----------

// The approved subject and body, only while the approval still matches the text and the firm is not blocked. Copying is
// decided here, not on the client, so a block or an edit elsewhere closes it at once.
export async function approvedText(headers: Headers, opportunityId: string, draftVersion: number) {
  await requirePermission(headers, "crm.view");
  const [o] = await db.select().from(leadOpportunity).where(eq(leadOpportunity.id, opportunityId));
  if (!o) throw new UserError("Fırsat bulunamadı.");
  const [l] = await db.select().from(lead).where(eq(lead.id, o.leadId));
  if (restrictionFor(leadKey(l), await activeRestrictions())) throw new UserError("Bu firmayla bilgi paylaşımı kapalı (Rakip).");
  if (o.approvedVersion === null || o.approvedVersion !== o.draftVersion || o.draftVersion !== draftVersion) throw new UserError("Metin değişti; kopyalamadan önce yeniden onaylayın.");
  return { subject: o.subject ?? "", body: o.draftBody ?? "" };
}

export async function opportunityHistory(headers: Headers, opportunityId: string): Promise<EventView[]> {
  await requirePermission(headers, "crm.view");
  if (!isUuid(opportunityId)) return [];
  const rows = await db
    .select({ e: opportunityEvent, who: user.name })
    .from(opportunityEvent)
    .leftJoin(user, eq(user.id, opportunityEvent.userId))
    .where(eq(opportunityEvent.opportunityId, opportunityId))
    .orderBy(asc(opportunityEvent.recordedAt), asc(opportunityEvent.id));
  return rows.map(({ e, who }) => ({ id: e.id, action: e.action, note: e.note, channel: e.channel, outcome: e.outcome, contactAt: e.contactAt?.toISOString() ?? null, followUpOn: e.followUpOn, recordedAt: e.recordedAt.toISOString(), who, source: e.recordSource }));
}

// ---------- Tüm işler ----------

export type WorkItem = {
  opportunityId: string;
  leadId: string;
  name: string;
  work: { kind: WorkKind; productId: string | null; groupKey: string | null; market: string; name: string };
  stage: Stage;
  approved: boolean;
  followUpOn: string | null;
  afterContact: boolean; // a follow-up after a real contact, as opposed to a planned one
  due: "gecikti" | "bugun" | "yaklasan" | "tarihsiz";
};

// Open drafts and follow-ups in every campaign, overdue first, then today, upcoming and undated drafts. Blocked,
// archived and converted firms are left out.
export async function allWork(headers: Headers): Promise<{ items: WorkItem[]; restrictions: Board["restrictions"] }> {
  await requirePermission(headers, "crm.view");
  const today = istanbulDate(new Date());
  const [rows, restrictions] = await Promise.all([
    db
      .select({ o: leadOpportunity, l: { id: lead.id, name: lead.name, website: lead.website, customerId: lead.customerId, archivedAt: lead.archivedAt }, c: salesCampaign })
      .from(leadOpportunity)
      .innerJoin(lead, eq(lead.id, leadOpportunity.leadId))
      .innerJoin(salesCampaign, eq(salesCampaign.id, leadOpportunity.campaignId))
      .where(inArray(leadOpportunity.stage, ["taslak", "takip"])),
    activeRestrictions(),
  ]);
  const items: WorkItem[] = rows
    .filter(({ l }) => !l.customerId && !l.archivedAt && !restrictionFor(firmKey(l.name, l.website), restrictions))
    .map(({ o, l, c }) => ({
      opportunityId: o.id,
      leadId: l.id,
      name: l.name,
      work: { kind: c.kind, productId: c.productId, groupKey: c.groupKey, market: c.market, name: c.name },
      stage: o.stage,
      approved: o.approvedVersion !== null && o.approvedVersion === o.draftVersion,
      followUpOn: o.followUpOn,
      afterContact: o.lastContactAt !== null,
      due: !o.followUpOn ? "tarihsiz" : o.followUpOn < today ? "gecikti" : o.followUpOn === today ? "bugun" : "yaklasan",
    }));
  const order = { gecikti: 0, bugun: 1, yaklasan: 2, tarihsiz: 3 };
  items.sort((a, b) => order[a.due] - order[b.due] || (a.followUpOn ?? "").localeCompare(b.followUpOn ?? "") || a.name.localeCompare(b.name, "tr"));
  const leadNames = new Map(rows.map(({ l }) => [l.id, l.name]));
  const named = restrictions.filter((x) => x.leadId && !leadNames.has(x.leadId));
  const extra = named.length ? await db.select({ id: lead.id, name: lead.name }).from(lead).where(inArray(lead.id, named.map((x) => x.leadId!))) : [];
  for (const e of extra) leadNames.set(e.id, e.name);
  return { items, restrictions: restrictions.map((x) => ({ id: x.id, name: (x.leadId && leadNames.get(x.leadId)) || x.normName, domain: x.domain, leadId: x.leadId })) };
}

// What the Satış overview shows about this screen: open drafts and follow-ups, firms reached in the last 30 days,
// firms we don't share with, and the busiest works. Reads only.
export type OpportunitySummary = {
  drafts: number;
  approved: number;
  followUps: number;
  overdue: number;
  reached: number; // distinct firms with a contact recorded in the last 30 days
  blocked: number;
  works: { name: string; drafts: number; followUps: number; href: string }[];
};
export async function opportunitySummary(headers: Headers): Promise<OpportunitySummary> {
  const since = new Date(Date.now() - 30 * 24 * 3600 * 1000);
  const [{ items, restrictions }, [reached]] = await Promise.all([
    allWork(headers),
    db.select({ n: sql<number>`count(distinct ${leadOpportunity.leadId})::int` }).from(leadOpportunity).where(and(isNotNull(leadOpportunity.lastContactAt), gte(leadOpportunity.lastContactAt, since))),
  ]);
  const byWork = new Map<string, { name: string; drafts: number; followUps: number; href: string }>();
  for (const x of items) {
    const key = `${x.work.kind}:${x.work.productId ?? x.work.groupKey}:${x.work.market}`;
    const w = byWork.get(key) ?? { name: x.work.name, drafts: 0, followUps: 0, href: `/musteriler/adaylar/firsatlar?${x.work.kind}=${encodeURIComponent(x.work.kind === "urun" ? x.work.productId! : x.work.groupKey!)}${x.work.market !== "Türkiye" ? `&pazar=${encodeURIComponent(x.work.market)}` : ""}` };
    if (x.stage === "taslak") w.drafts++;
    else w.followUps++;
    byWork.set(key, w);
  }
  return {
    drafts: items.filter((x) => x.stage === "taslak").length,
    approved: items.filter((x) => x.stage === "taslak" && x.approved).length,
    followUps: items.filter((x) => x.stage === "takip").length,
    overdue: items.filter((x) => x.stage === "takip" && (x.due === "gecikti" || x.due === "bugun")).length,
    reached: reached.n,
    blocked: restrictions.length,
    works: [...byWork.values()].sort((a, b) => b.drafts + b.followUps - (a.drafts + a.followUps) || a.name.localeCompare(b.name, "tr")).slice(0, 5),
  };
}

// ---------- adding firms ----------

async function previewContext(tx: Tx | typeof db, campaignId: string | null, restrictions: Restriction[]) {
  const [customers, leads, inCampaign] = await Promise.all([
    tx.select({ id: customer.id, name: customer.name, website: customer.website }).from(customer).where(isNull(customer.archivedAt)),
    tx.select({ id: lead.id, name: lead.name, website: lead.website, customerId: lead.customerId, archivedAt: lead.archivedAt }).from(lead),
    campaignId ? tx.select({ leadId: leadOpportunity.leadId }).from(leadOpportunity).where(eq(leadOpportunity.campaignId, campaignId)) : Promise.resolve([] as { leadId: string }[]),
  ]);
  const inSet = new Set(inCampaign.map((x) => x.leadId));
  return {
    customers: customers.map((c) => ({ id: c.id, name: c.name, ...firmKey(c.name, c.website) })),
    leads: leads.map((l) => ({ id: l.id, name: l.name, ...firmKey(l.name, l.website), customerId: l.customerId, archived: Boolean(l.archivedAt), inCampaign: inSet.has(l.id) })),
    restricted: restrictions.map((r) => ({ normName: r.normName, domain: r.domain })),
  };
}

// Read-only: which of the rows may be saved into this work, and why the rest may not.
export async function previewRows(headers: Headers, rawWork: unknown, rows: (IntakeRow | LineRow)[]): Promise<PreviewRow[]> {
  await requirePermission(headers, "crm.view");
  const r = await resolveWork(headers, rawWork);
  const campaign = await findCampaign(db, r.work);
  return previewIntake(rows, await previewContext(db, campaign?.id ?? null, await activeRestrictions()));
}

const intakeRowInput = z.object({
  line: z.number().int(),
  sourceKey: z.string().min(1).max(400),
  rank: z.number().int().min(0),
  signal: z.string().min(1).max(40),
  question: z.string().max(600),
  name: z.string().trim().min(2).max(300),
  website: z.string().max(500).nullable(),
  domain: z.string().max(300).nullable(),
  why: z.string().trim().min(1).max(2000),
  links: z.array(z.object({ title: z.string().max(300), url: z.string().max(1000), date: z.string().max(20).optional() })).max(20),
  contact: z.object({ phone: z.string().max(100).optional(), email: z.string().max(200).optional(), form: z.string().max(500).optional(), linkedin: z.string().max(500).optional() }),
  city: z.string().max(100).optional(),
  sector: z.string().max(200).optional(),
  taxId: z.string().regex(/^\d{10,11}$/).optional(),
});
const commitInput = z.object({ work: workInput, requestId, report: z.string().trim().min(1).max(200), reportDate: day.nullable(), rows: z.array(intakeRowInput).min(1, { error: "Seçili satır yok." }).max(100) });

export type CommitResult = { leadsAdded: number; linked: number; opportunities: number; sources: number; skipped: { line: number; reason: string }[] };

// Saves the rows a person picked and confirmed, checking each again against the current records. New firms become
// Adaylar; known ones are linked. Opportunity, sources and events are written in one transaction, and the same file
// or line a second time adds nothing. Nothing is visited or sent.
export async function commitRows(headers: Headers, input: z.input<typeof commitInput>): Promise<CommitResult> {
  const actor = await requirePermission(headers, "crm.edit");
  const data = parseInput(commitInput, input);
  const r = await resolveWork(headers, data.work);
  const result: CommitResult = { leadsAdded: 0, linked: 0, opportunities: 0, sources: 0, skipped: [] };
  await db.transaction(async (tx) => {
    const campaign = await ensureCampaign(tx, r, actor.userId);
    // One importer per campaign at a time, so two tabs saving the same package don't race past the preview.
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${campaign.id}))`);
    const restrictions = await activeRestrictions(tx);
    const preview = previewIntake(data.rows as IntakeRow[], await previewContext(tx, campaign.id, restrictions));
    for (const p of preview) {
      const row = p.row!;
      if (p.status === "mevcut") {
        // Already in this work: the same package again. Only a source line it doesn't have yet is added.
        const [o] = await tx.select({ id: leadOpportunity.id }).from(leadOpportunity).where(and(eq(leadOpportunity.campaignId, campaign.id), eq(leadOpportunity.leadId, p.leadId!)));
        if (o) result.sources += await addSource(tx, o.id, row, data, actor.userId);
        else result.skipped.push({ line: p.line, reason: p.reason });
        continue;
      }
      if (!p.selectable) {
        result.skipped.push({ line: p.line, reason: p.reason });
        continue;
      }
      let leadId = p.leadId ?? null;
      if (!leadId) {
        const normName = normFirm(row.name);
        try {
          const [created] = await tx
            .insert(lead)
            .values({
              name: row.name,
              normName,
              website: row.website,
              city: row.city ?? null,
              sector: row.sector ?? null,
              why: row.why,
              taxId: row.taxId ?? null,
              contact: row.contact,
              sources: [{ report: data.report, at: data.reportDate ?? istanbulDate(new Date()), links: row.links }],
            })
            .returning({ id: lead.id });
          leadId = created.id;
          await tx.insert(leadEvent).values({ leadId, kind: "eklendi", text: `Eklendi: ${data.report} (Ürün fırsatları · ${r.name})`, userId: actor.userId });
          await logActivity(tx, { entity: "aday", entityId: leadId, label: row.name, action: "eklendi", detail: data.report, userId: actor.userId });
          result.leadsAdded++;
        } catch (error) {
          if (!isUniqueViolation(error, "lead_norm_name_unique")) throw error;
          const [existing] = await tx.select({ id: lead.id }).from(lead).where(eq(lead.normName, normName));
          leadId = existing.id;
          result.linked++;
        }
      } else result.linked++;
      let o: { id: string } | undefined;
      try {
        [o] = await tx
          .insert(leadOpportunity)
          .values({ campaignId: campaign.id, leadId, rank: row.rank, signal: row.signal, question: row.question || firstQuestion(r.product, r.product ? null : r.name, row.signal, r.family), updatedBy: actor.userId })
          .returning({ id: leadOpportunity.id });
        result.opportunities++;
        await tx.insert(opportunityEvent).values({ opportunityId: o.id, userId: actor.userId, requestId: `${data.requestId}:${row.sourceKey}`, action: "eklendi", toStage: "incele", version: 1, note: `${data.report} · ${row.rank ? `${row.rank}. sıra` : "elle"}` });
        await logActivity(tx, { entity: "firsat", entityId: o.id, label: `${row.name} · ${r.name}`, action: "eklendi", detail: data.report, userId: actor.userId });
      } catch (error) {
        if (!isUniqueViolation(error, "lead_opportunity_campaign_lead_idx")) throw error;
        [o] = await tx.select({ id: leadOpportunity.id }).from(leadOpportunity).where(and(eq(leadOpportunity.campaignId, campaign.id), eq(leadOpportunity.leadId, leadId)));
      }
      result.sources += await addSource(tx, o!.id, row, data, actor.userId);
    }
  });
  return result;
}

async function addSource(tx: Tx, opportunityId: string, row: IntakeRow, data: { report: string; reportDate: string | null }, userId: string) {
  const inserted = await tx
    .insert(opportunitySource)
    .values({ opportunityId, kind: row.signal === "elle" ? "elle" : "rapor", report: data.report, reportDate: data.reportDate, sourceKey: row.sourceKey, rank: row.rank, why: row.why, question: row.question || null, signal: row.signal, links: row.links, addedBy: userId })
    .onConflictDoNothing()
    .returning({ id: opportunitySource.id });
  return inserted.length;
}

