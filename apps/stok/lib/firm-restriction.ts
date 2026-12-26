import { and, eq, ne, or, sql } from "drizzle-orm";
import { db, type Tx } from "../db";
import { customer, firmRestriction, lead, leadOpportunity, opportunityEvent } from "../db/schema";
import { logActivity } from "./activity";
import { UserError } from "./errors";
import { blockReason } from "./opportunity-labels";
import { firmKey, sameFirm, type FirmKey } from "./opportunity-text";

// Rakip · Bilgi paylaşma: one decision per firm, for every product, group and market. Marking it closes every open
// opportunity of that firm; lifting it leaves them closed. The firm's own contact preferences are never touched here.

export type Restriction = typeof firmRestriction.$inferSelect;

export async function activeRestrictions(tx: Tx | typeof db = db): Promise<Restriction[]> {
  return tx.select().from(firmRestriction).where(eq(firmRestriction.active, true));
}

export const restrictionFor = (key: FirmKey, restrictions: Restriction[]) => restrictions.find((r) => sameFirm(key, { normName: r.normName, domain: r.domain }));

// Used wherever information could leave: drafts, copies, the morning e-mail to a customer.
export async function isRestrictedFirm(key: FirmKey, tx: Tx | typeof db = db) {
  return Boolean(restrictionFor(key, await activeRestrictions(tx)));
}

// Every Aday that is the same firm, by cleaned name or site, plus the Müşteri it is linked to.
async function firmLeads(tx: Tx, key: FirmKey) {
  const rows = await tx
    .select({ id: lead.id, name: lead.name, normName: lead.normName, website: lead.website, customerId: lead.customerId })
    .from(lead)
    .where(or(eq(lead.normName, key.normName), key.domain ? sql`lower(${lead.website}) like ${`%${key.domain}%`}` : sql`false`));
  return rows.filter((l) => sameFirm(key, firmKey(l.name, l.website)));
}

// Closes the firm's open opportunities and records why on each. The restriction row is written by the caller.
async function closeOpenWork(tx: Tx, leadIds: string[], by: { userId: string; requestId: string }) {
  if (!leadIds.length) return 0;
  const open = await tx
    .select({ id: leadOpportunity.id, stage: leadOpportunity.stage, version: leadOpportunity.version })
    .from(leadOpportunity)
    .where(and(sql`${leadOpportunity.leadId} in ${leadIds}`, ne(leadOpportunity.stage, "kapali")))
    .for("update");
  for (const o of open) {
    await tx
      .update(leadOpportunity)
      .set({ stage: "kapali", closedByRestriction: true, closeReason: blockReason, approvedVersion: null, approvedBy: null, approvedAt: null, followUpOn: null, planNote: null, version: o.version + 1, updatedAt: new Date(), updatedBy: by.userId })
      .where(eq(leadOpportunity.id, o.id));
    await tx.insert(opportunityEvent).values({ opportunityId: o.id, userId: by.userId, requestId: `${by.requestId}:${o.id}`, action: "engel", fromStage: o.stage, toStage: "kapali", version: o.version + 1, note: "Rakip olarak işaretlendi · Tüm ürünlerde paylaşım durduruldu." });
  }
  return open.length;
}

export type BlockInput = { leadId?: string; customerId?: string; requestId: string; confirmed: boolean };

// Marks the firm. `confirmed` is the person's explicit "no information to this firm for any product" tick, checked again here.
export async function blockFirmIn(tx: Tx, input: BlockInput, actor: { userId: string }) {
  if (!input.confirmed) throw new UserError("Firma engeli için açık onay gerekli.");
  let key: FirmKey;
  let label: string;
  let leadId: string | null = null;
  let customerId: string | null = input.customerId ?? null;
  if (input.leadId) {
    const [l] = await tx.select().from(lead).where(eq(lead.id, input.leadId)).for("update");
    if (!l) throw new UserError("Aday bulunamadı.");
    key = firmKey(l.name, l.website);
    label = l.name;
    leadId = l.id;
    customerId = customerId ?? l.customerId;
  } else if (input.customerId) {
    const [c] = await tx.select().from(customer).where(eq(customer.id, input.customerId)).for("update");
    if (!c) throw new UserError("Müşteri bulunamadı.");
    key = firmKey(c.name, c.website);
    label = c.name;
  } else throw new UserError("Engellenecek firma seçilmedi.");
  // One firm at a time: two people marking the same firm wait for each other.
  await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${key.normName}))`);
  if (restrictionFor(key, await activeRestrictions(tx))) throw new UserError("Bu firma zaten engelli.");
  const [row] = await tx
    .insert(firmRestriction)
    .values({ normName: key.normName, domain: key.domain, leadId, customerId, markedBy: actor.userId })
    .returning();
  const leads = await firmLeads(tx, key);
  const closed = await closeOpenWork(tx, leads.map((l) => l.id), { userId: actor.userId, requestId: input.requestId });
  // Approvals and drafts of already closed work also lapse, so nothing approved survives the decision.
  await tx
    .update(leadOpportunity)
    .set({ approvedVersion: null, approvedBy: null, approvedAt: null })
    .where(and(sql`${leadOpportunity.leadId} in ${leads.map((l) => l.id).concat(["00000000-0000-0000-0000-000000000000"])}`, sql`${leadOpportunity.approvedVersion} is not null`));
  await logActivity(tx, { entity: "aday", entityId: leadId ?? customerId ?? row.id, label, action: "duzenlendi", detail: `${blockReason} · ${closed} açık iş kapatıldı`, userId: actor.userId });
  return { restriction: row, closed, leadIds: leads.map((l) => l.id) };
}

// Lifts the decision after a separate, explicit confirmation. Old drafts, approvals and follow-ups stay closed.
export async function liftRestrictionIn(tx: Tx, input: { restrictionId: string; requestId: string; confirmed: boolean }, actor: { userId: string }) {
  if (!input.confirmed) throw new UserError("Engeli kaldırmak için açık onay gerekli.");
  const [row] = await tx.select().from(firmRestriction).where(and(eq(firmRestriction.id, input.restrictionId), eq(firmRestriction.active, true))).for("update");
  if (!row) throw new UserError("Etkin engel bulunamadı.");
  await tx
    .update(firmRestriction)
    .set({ active: false, liftedBy: actor.userId, liftedAt: new Date(), version: row.version + 1 })
    .where(eq(firmRestriction.id, row.id));
  const leads = await firmLeads(tx, { normName: row.normName, domain: row.domain });
  const closed = leads.length
    ? await tx
        .select({ id: leadOpportunity.id })
        .from(leadOpportunity)
        .where(and(sql`${leadOpportunity.leadId} in ${leads.map((l) => l.id)}`, eq(leadOpportunity.closedByRestriction, true)))
    : [];
  for (const o of closed) {
    await tx.insert(opportunityEvent).values({ opportunityId: o.id, userId: actor.userId, requestId: `${input.requestId}:${o.id}`, action: "engel_kalkti", note: "Firma engeli kaldırıldı · Fırsat hâlâ kapalı." });
  }
  await logActivity(tx, { entity: "aday", entityId: row.leadId ?? row.customerId ?? row.id, label: leads[0]?.name ?? row.normName, action: "duzenlendi", detail: "Firma engeli kaldırıldı", userId: actor.userId });
  return { lifted: row.id, stillClosed: closed.length };
}

