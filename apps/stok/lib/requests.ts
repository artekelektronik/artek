import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "../db";
import { notification, quoteRequest, requestStatus, user } from "../db/schema";
import { logActivity } from "./activity";
import { isUuid, parseInput, UserError } from "./errors";
import { appUrl } from "./finance-reminders";
import { requirePermission } from "./guard";
import { requestChannelLabels, requestChannels, requestSourceLabels, requestSources } from "./request-source";
import { requestStatusLabels } from "./request-status";

// Talepler: quote requests. Those from the ferritnuve.com form land here and are emailed to whoever answers them; those that came by
// phone, WhatsApp or email are typed in by whoever took them, so that one list says how many requests the site brings.
export const requestsTo = "merve@ferritnuve.com";

const optional = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => v || undefined);

const requestInput = z.object({
  name: z.string().trim().min(2, { error: "Ad veya firma gerekli." }).max(200),
  contact: z.string().trim().min(5, { error: "E-posta veya telefon gerekli." }).max(200),
  message: z.string().trim().min(5, { error: "İhtiyacınızı yazın." }).max(4000),
  subject: optional(300),
  productCode: optional(100),
  pageUrl: optional(1000),
  locale: z.enum(["tr", "en"]).default("tr"),
  photoUrl: optional(1000),
  channel: z.enum(requestChannels).default("form"),
  source: z.enum(requestSources).optional(),
});
export type RequestInput = z.input<typeof requestInput>;

export function requestEmail(r: z.output<typeof requestInput>) {
  return {
    subject: `Siteden teklif talebi: ${r.name}${r.subject ? ` (${r.subject})` : ""}`,
    body: [
      `Kimden: ${r.name}`,
      `İletişim: ${r.contact}`,
      r.subject && `Konu: ${r.subject}${r.productCode ? ` (Kod: ${r.productCode})` : ""}`,
      "",
      "İhtiyaç:",
      r.message,
      "",
      r.photoUrl && `Fotoğraf: ${r.photoUrl}`,
      r.pageUrl && `Yazdığı sayfa: ${r.pageUrl}`,
      r.locale === "en" && "Ziyaretçi İngilizce sayfadan yazdı.",
      "",
      `Yanıtlayınca işaretleyin: ${appUrl()}/musteriler/talepler`,
    ]
      .filter((line) => line !== undefined && line !== false)
      .join("\n"),
  };
}

// Saves the request, logs it and queues the email, all or nothing.
export async function createRequest(input: RequestInput) {
  const data = parseInput(requestInput, input);
  return db.transaction(async (tx) => {
    const [row] = await tx.insert(quoteRequest).values(data).returning({ id: quoteRequest.id });
    await logActivity(tx, { entity: "talep", entityId: row.id, label: data.name, action: "eklendi", detail: data.subject ?? null, userId: null, via: "site" });
    await tx.insert(notification).values({ kind: "site_talebi", ...requestEmail(data), recipients: [requestsTo] });
    return row.id;
  });
}

// A request that came by phone, WhatsApp or email. Not emailed: the person entering it already has it.
const manualInput = requestInput.pick({ name: true, contact: true, message: true, subject: true }).extend({
  channel: z.enum(["telefon", "whatsapp", "eposta"], { error: "Nasıl geldiğini seçin." }),
  source: z.enum(requestSources).optional(),
});
export type ManualRequestInput = z.input<typeof manualInput>;

export async function addRequest(headers: Headers, input: ManualRequestInput) {
  const actor = await requirePermission(headers, "crm.edit");
  const data = parseInput(manualInput, input);
  return db.transaction(async (tx) => {
    const [row] = await tx.insert(quoteRequest).values(data).returning({ id: quoteRequest.id });
    await logActivity(tx, { entity: "talep", entityId: row.id, label: data.name, action: "eklendi", detail: requestChannelLabels[data.channel], userId: actor.userId });
    return row.id;
  });
}

export async function listRequests() {
  return db
    .select({
      id: quoteRequest.id,
      name: quoteRequest.name,
      contact: quoteRequest.contact,
      message: quoteRequest.message,
      subject: quoteRequest.subject,
      productCode: quoteRequest.productCode,
      pageUrl: quoteRequest.pageUrl,
      locale: quoteRequest.locale,
      photoUrl: quoteRequest.photoUrl,
      channel: quoteRequest.channel,
      source: quoteRequest.source,
      status: quoteRequest.status,
      statusBy: user.name,
      statusAt: quoteRequest.statusAt,
      createdAt: quoteRequest.createdAt,
    })
    .from(quoteRequest)
    .leftJoin(user, eq(user.id, quoteRequest.statusBy))
    .orderBy(desc(quoteRequest.createdAt))
    .limit(500);
}

const statusInput = z.object({ id: z.uuid(), status: z.enum(requestStatus.enumValues, { error: "Durum seçin." }) });

export async function setRequestStatus(headers: Headers, input: z.input<typeof statusInput>) {
  const actor = await requirePermission(headers, "crm.edit");
  const data = parseInput(statusInput, input);
  await db.transaction(async (tx) => {
    const [row] = await tx.select().from(quoteRequest).where(eq(quoteRequest.id, data.id)).for("update");
    if (!row) throw new UserError("Talep bulunamadı.");
    if (row.status === data.status) return;
    await tx.update(quoteRequest).set({ status: data.status, statusBy: actor.userId, statusAt: new Date() }).where(eq(quoteRequest.id, data.id));
    await logActivity(tx, { entity: "talep", entityId: row.id, label: row.name, action: "duzenlendi", detail: `${requestStatusLabels[row.status]} → ${requestStatusLabels[data.status]}`, userId: actor.userId });
  });
}

const sourceInput = z.object({ id: z.uuid(), source: z.enum(requestSources, { error: "Kaynak seçin." }) });

// Records the customer's answer to "Bize nereden ulaştınız?".
export async function setRequestSource(headers: Headers, input: z.input<typeof sourceInput>) {
  const actor = await requirePermission(headers, "crm.edit");
  const data = parseInput(sourceInput, input);
  await db.transaction(async (tx) => {
    const [row] = await tx.select().from(quoteRequest).where(eq(quoteRequest.id, data.id)).for("update");
    if (!row) throw new UserError("Talep bulunamadı.");
    if (row.source === data.source) return;
    await tx.update(quoteRequest).set({ source: data.source }).where(eq(quoteRequest.id, data.id));
    await logActivity(tx, { entity: "talep", entityId: row.id, label: row.name, action: "duzenlendi", detail: `Kaynak: ${requestSourceLabels[data.source]}`, userId: actor.userId });
  });
}

// Removes a request for good, for test entries and mistakes; the İşlem geçmişi keeps the trace.
export async function deleteRequest(headers: Headers, id: string) {
  const actor = await requirePermission(headers, "crm.edit");
  if (!isUuid(id)) throw new UserError("Talep bulunamadı.");
  await db.transaction(async (tx) => {
    const [row] = await tx.delete(quoteRequest).where(eq(quoteRequest.id, id)).returning();
    if (!row) throw new UserError("Talep bulunamadı.");
    await logActivity(tx, { entity: "talep", entityId: id, label: row.name, action: "silindi", detail: row.subject ?? requestChannelLabels[row.channel as keyof typeof requestChannelLabels] ?? null, userId: actor.userId });
  });
}
