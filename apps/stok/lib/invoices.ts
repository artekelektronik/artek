import { createHash } from "node:crypto";
import { and, asc, count, desc, eq, inArray, isNotNull, isNull, lt, sql } from "drizzle-orm";
import { z } from "zod";
import { extractText, getDocumentProxy } from "unpdf";
import { db, type Tx } from "../db";
import { customer, invoice, invoiceFile, invoiceLine, lokasyon, payment, product, productComponent, productLabor, productPrice, stockMovement, user, type InvoiceBuyer, type LineComponent } from "../db/schema";
import { loadLabor } from "./quote";
import { laborPerUnit, lineLabor } from "./quote-calc";
import { logActivity } from "./activity";
import { restoreCustomerIn, restoreInvoiceIn } from "./archive";
import { recordChanges } from "./customer-changes";
import { isUuid, parseInput, UserError } from "./errors";
import { requirePermission } from "./guard";
import { lineCost, type PurchasePrice } from "./gross-profit-calc";
import { ratesOn } from "./historic-rates";
import { matchCustomer, matchProduct, newCustomer, prepareProducts } from "./invoice-match";
import { defaultLokasyonId } from "./lokasyon";
import { postDocumentIn, reversalLine } from "./ledger";
import { can } from "./permissions";
import { formatIstanbulTime, istanbulDate } from "./time";
import { linkLeadsByTaxId } from "./leads";
import { manualTotals, missingNumbers, money } from "./finance-calc";
import { InvoiceParseError, parseInvoiceText, productGroup, productName } from "./invoice-parse";
import { proformaScenario } from "./labels";

export type ImportResult =
  | { status: "eklendi" | "tekrar"; id: string; number: string; customer: string; issuedOn: string; pdfAdded?: boolean }
  | { status: "okunamadi"; reason: string };

const hasFile = sql<boolean>`exists (select 1 from ${invoiceFile} where ${invoiceFile.invoiceId} = ${invoice.id})`;
const isManual = sql<boolean>`${invoice.ettn} is null`; // typed by hand, its PDF not uploaded yet

export async function pdfText(bytes: Uint8Array) {
  // pdf.js may take over the buffer it is given; the original bytes are still needed afterwards.
  const pdf = await getDocumentProxy(bytes.slice());
  const { text } = await extractText(pdf, { mergePages: true });
  return text;
}

// A new draft, a repeat (same ETTN) or a reason it can't be read; the Müşteri is set only if the VKN is known.
export async function importInvoiceText(
  headers: Headers,
  input: { fileName: string; text: string; sha256: string; bytes?: Uint8Array },
): Promise<ImportResult> {
  const actor = await requirePermission(headers, "finance.edit");
  let parsed;
  try {
    parsed = parseInvoiceText(input.text);
  } catch (error) {
    if (error instanceof InvoiceParseError) return { status: "okunamadi", reason: error.message };
    throw error;
  }
  const { buyer } = parsed;

  return db.transaction(async (tx) => {
    const [known] = await tx.select({ id: customer.id }).from(customer).where(eq(customer.taxId, buyer.taxId));
    const fields = {
      ettn: parsed.ettn,
      number: parsed.number,
      issuedOn: parsed.issuedOn,
      scenario: parsed.scenario,
      type: parsed.type,
      buyer,
      netAmount: parsed.netAmount.toFixed(2),
      totalAmount: parsed.totalAmount.toFixed(2),
      fileName: input.fileName,
      fileSha256: input.sha256,
      rawText: input.text,
      uploadedBy: actor.userId,
    };
    const summary = { number: parsed.number, customer: buyer.name, issuedOn: parsed.issuedOn };
    // True when the PDF was stored now (an invoice uploaded before PDFs were kept gets it on a repeat).
    const keepFile = async (invoiceId: string) =>
      Boolean(
        input.bytes &&
          (await tx.insert(invoiceFile).values({ invoiceId, bytes: Buffer.from(input.bytes) }).onConflictDoNothing().returning({ id: invoiceFile.invoiceId })).length,
      );
    type Picked = Pick<typeof invoiceLine.$inferSelect, "productId" | "stockQuantity" | "components">;
    const insertLines = (invoiceId: string, picked = new Map<number, Picked>()) =>
      parsed.lines.length
        ? tx.insert(invoiceLine).values(
            parsed.lines.map((line, i) => ({
              invoiceId,
              seq: i + 1,
              description: line.description,
              productName: productName(line.description),
              productGroup: productGroup(line.description),
              quantity: String(line.quantity),
              unit: line.unit,
              unitPrice: String(line.unitPrice),
              amount: line.amount.toFixed(2),
              ...picked.get(i + 1),
            })),
          )
        : null;

    // A manual draft with this number takes the PDF's data and keeps the choices made for its lines.
    const [manual] = await tx
      .select({ id: invoice.id, customerId: invoice.customerId })
      .from(invoice)
      .where(and(isNull(invoice.ettn), eq(invoice.number, parsed.number), eq(invoice.status, "taslak")));
    if (manual) {
      const lines = await tx
        .select({ seq: invoiceLine.seq, productId: invoiceLine.productId, stockQuantity: invoiceLine.stockQuantity, components: invoiceLine.components })
        .from(invoiceLine)
        .where(eq(invoiceLine.invoiceId, manual.id));
      await tx.update(invoice).set({ ...fields, customerId: known?.id ?? manual.customerId }).where(eq(invoice.id, manual.id));
      await tx.delete(invoiceLine).where(eq(invoiceLine.invoiceId, manual.id));
      await insertLines(manual.id, new Map(lines.map(({ seq, ...picked }) => [seq, picked])));
      await keepFile(manual.id);
      await logActivity(tx, { entity: "fatura", entityId: manual.id, label: `${parsed.number} · ${buyer.name}`, action: "duzenlendi", detail: `PDF eklendi: ${input.fileName}`, userId: actor.userId });
      return { status: "eklendi" as const, id: manual.id, ...summary };
    }

    const [added] = await tx
      .insert(invoice)
      .values({ ...fields, customerId: known?.id ?? null })
      .onConflictDoNothing({ target: invoice.ettn })
      .returning({ id: invoice.id });
    if (!added) {
      // A repeat attaches a missing PDF and brings an archived invoice back.
      const [existing] = await tx.select({ id: invoice.id }).from(invoice).where(eq(invoice.ettn, parsed.ettn));
      const pdfAdded = await keepFile(existing.id);
      const restored = await restoreInvoiceIn(tx, existing.id, { userId: actor.userId, why: "Aynı fatura tekrar yüklendi" });
      return { status: restored ? ("eklendi" as const) : ("tekrar" as const), id: existing.id, ...summary, pdfAdded };
    }
    await keepFile(added.id);
    await logActivity(tx, { entity: "fatura", entityId: added.id, label: `${parsed.number} · ${buyer.name}`, action: "eklendi", detail: input.fileName, userId: actor.userId });
    await insertLines(added.id);
    return { status: "eklendi" as const, id: added.id, ...summary };
  });
}

export async function importInvoicePdf(headers: Headers, input: { fileName: string; bytes: Uint8Array }) {
  await requirePermission(headers, "finance.edit");
  const sha256 = createHash("sha256").update(input.bytes).digest("hex");
  let text: string;
  try {
    text = await pdfText(input.bytes);
  } catch {
    return { status: "okunamadi", reason: "Dosya PDF olarak açılamadı." } satisfies ImportResult;
  }
  return importInvoiceText(headers, { fileName: input.fileName, text, sha256, bytes: input.bytes });
}

export async function invoiceList(headers: Headers) {
  await requirePermission(headers, "finance.view");
  const rows = await db
    .select({
      id: invoice.id,
      number: invoice.number,
      scenario: invoice.scenario,
      type: invoice.type,
      issuedOn: invoice.issuedOn,
      netAmount: invoice.netAmount,
      totalAmount: invoice.totalAmount,
      status: invoice.status,
      manual: isManual,
      customerId: invoice.customerId,
      // A draft whose VKN is not a Müşteri yet shows the buyer as printed.
      customer: sql<string>`coalesce(${customer.name}, ${invoice.buyer}->>'name')`,
      lokasyon: lokasyon.name,
      uploadedAt: invoice.uploadedAt,
      archivedAt: invoice.archivedAt,
      archiveReason: invoice.archiveReason,
      hasFile,
    })
    .from(invoice)
    .leftJoin(customer, eq(customer.id, invoice.customerId))
    .leftJoin(lokasyon, eq(lokasyon.id, invoice.lokasyonId))
    .orderBy(desc(invoice.issuedOn), desc(invoice.number));
  const lastUpload = rows.reduce<Date | null>((m, r) => (!m || r.uploadedAt > m ? r.uploadedAt : m), null);
  return { rows, lastUpload, gaps: missingNumbers(rows) };
}

// The newest invoices for the Finans özet, drafts included so they get confirmed.
export async function recentInvoices(headers: Headers, limit: number) {
  await requirePermission(headers, "finance.view");
  return db
    .select({
      id: invoice.id,
      number: invoice.number,
      type: invoice.type,
      issuedOn: invoice.issuedOn,
      netAmount: invoice.netAmount,
      status: invoice.status,
      customer: sql<string>`coalesce(${customer.name}, ${invoice.buyer}->>'name')`,
    })
    .from(invoice)
    .leftJoin(customer, eq(customer.id, invoice.customerId))
    .where(isNull(invoice.archivedAt))
    .orderBy(desc(invoice.issuedOn), desc(invoice.number))
    .limit(limit);
}

// What the invoice forms pick from; recipes are each Ürün's reçete (what one unit uses).
async function pickerOptions() {
  const [customers, products, recipeRows] = await Promise.all([
    db.select({ id: customer.id, name: customer.name, taxId: customer.taxId }).from(customer).orderBy(asc(customer.name)),
    db
      .select({ id: product.id, code: product.code, name: product.name, category: product.category, manufacturerCode: product.manufacturerCode, unit: product.unit })
      .from(product)
      .where(isNull(product.archivedAt))
      .orderBy(asc(product.name)),
    db.select().from(productComponent),
  ]);
  const recipes: Record<string, LineComponent[]> = {};
  for (const r of recipeRows) (recipes[r.productId] ??= []).push({ productId: r.componentId, quantity: r.quantity });
  return { customers, products, recipes };
}

export async function manualInvoiceOptions(headers: Headers) {
  await requirePermission(headers, "finance.edit");
  return pickerOptions();
}

// What each line of a confirmed sale cost, as Brüt kâr counts it, plus the İşçilik of a built line; `missing` says why not.
async function lineCosts(issuedOn: string, lines: (typeof invoiceLine.$inferSelect)[]) {
  const ids = [...new Set(lines.flatMap((l) => [l.productId, ...(l.components ?? []).map((c) => c.productId)]).filter((id) => id !== null))];
  const [priceRows, labor, rates] = await Promise.all([
    ids.length ? db.select({ productId: productPrice.productId, price: productPrice.purchasePrice, currency: productPrice.purchaseCurrency }).from(productPrice).where(inArray(productPrice.productId, ids)) : [],
    loadLabor(),
    ratesOn([issuedOn]),
  ]);
  const prices = new Map<string, PurchasePrice>(priceRows.flatMap((p) => (p.price ? [[p.productId, { price: p.price, currency: p.currency }]] : [])));
  return (l: typeof invoiceLine.$inferSelect): { missing: string } | { cost: number; labor: number } => {
    const cost = lineCost({ ...l, issuedOn }, prices, (date) => rates.get(date) ?? null);
    if (typeof cost === "string") return { missing: cost };
    const perUnit = laborPerUnit(l.productId ? labor.byProduct.get(l.productId) : undefined, labor.rate);
    return { cost, labor: l.components?.length ? lineLabor(l.laborHours, l.quantity, perUnit, labor.rate) : 0 };
  };
}

// The review sheet's data: the invoice, its suggested matches and the choices.
export async function invoiceReview(headers: Headers, id: string) {
  const actor = await requirePermission(headers, "finance.view");
  if (!isUuid(id)) return null;
  const [row] = await db
    .select({
      id: invoice.id,
      ettn: invoice.ettn,
      number: invoice.number,
      issuedOn: invoice.issuedOn,
      scenario: invoice.scenario,
      type: invoice.type,
      status: invoice.status,
      manual: isManual,
      buyer: invoice.buyer,
      customerId: invoice.customerId,
      netAmount: invoice.netAmount,
      totalAmount: invoice.totalAmount,
      fileName: invoice.fileName,
      lokasyonId: invoice.lokasyonId,
      materialsLokasyonId: invoice.materialsLokasyonId,
      stockDocumentId: invoice.stockDocumentId,
      confirmedAt: invoice.confirmedAt,
      confirmedBy: user.name,
      archivedAt: invoice.archivedAt,
      hasFile,
    })
    .from(invoice)
    .leftJoin(user, eq(user.id, invoice.confirmedBy))
    .where(eq(invoice.id, id));
  if (!row) return null;
  const confirmed = row.status === "onaylandi";

  const proforma = row.scenario === proformaScenario;
  const [lines, { customers, products, recipes }, places, learnedRows, payments, openProformas, preferred] = await Promise.all([
    db.select().from(invoiceLine).where(eq(invoiceLine.invoiceId, id)).orderBy(asc(invoiceLine.seq)),
    pickerOptions(),
    db.select({ id: lokasyon.id, name: lokasyon.name, openedAt: lokasyon.openedAt }).from(lokasyon).orderBy(asc(lokasyon.name)),
    // Earlier confirmed lines with this invoice's line names; the latest wins.
    confirmed
      ? []
      : db
          .select({ productName: invoiceLine.productName, productId: invoiceLine.productId })
          .from(invoiceLine)
          .innerJoin(invoice, eq(invoice.id, invoiceLine.invoiceId))
          .where(
            and(
              eq(invoice.status, "onaylandi"),
              isNotNull(invoiceLine.productId),
              sql`${invoiceLine.productName} in (select product_name from invoice_line where invoice_id = ${id})`,
            ),
          )
          .orderBy(asc(invoice.confirmedAt)),
    db.select().from(payment).where(eq(payment.invoiceId, id)).orderBy(asc(payment.paidOn), asc(payment.createdAt)),
    // Proformas a waiting e-Fatura can become (same KDV-hariç total, ADR-0008); the buyer's own first.
    row.ettn && !confirmed && !row.archivedAt
      ? db
          .select({ id: invoice.id, number: invoice.number, issuedOn: invoice.issuedOn, netAmount: invoice.netAmount, buyerName: sql<string>`${invoice.buyer}->>'name'`, sameBuyer: sql<boolean>`${invoice.buyer}->>'taxId' = ${row.buyer.taxId}` })
          .from(invoice)
          .where(and(eq(invoice.scenario, proformaScenario), isNull(invoice.archivedAt), sql`abs(${invoice.netAmount} - ${row.netAmount}) <= 1`))
          .orderBy(sql`${invoice.buyer}->>'taxId' = ${row.buyer.taxId} desc`, desc(invoice.issuedOn))
      : [],
    defaultLokasyonId(),
  ]);
  const learned = new Map(learnedRows.map((r) => [r.productName, r.productId!]));
  const prepared = prepareProducts(products);
  const isReturn = row.type === "IADE";
  const costOf = confirmed && !isReturn ? await lineCosts(row.issuedOn, lines) : undefined;
  const stockAction = isReturn ? "stock.receive" : "stock.out";
  // Lokasyon where this user may move stock. One still awaiting its Açılış sayımı (Karaköy) is offered too: the sale
  // is recorded as its sale, nothing moves in its stock (ADR-0011).
  const usable = places.filter((l) => l.id === row.lokasyonId || can(actor, stockAction, l.id));

  return {
    ...row,
    proforma,
    payable: (confirmed || proforma) && !isReturn && !row.archivedAt,
    payments,
    openProformas,
    confirmedAtText: row.confirmedAt ? formatIstanbulTime(row.confirmedAt) : null,
    isReturn,
    customerMatch: row.customerId ? { customerId: row.customerId, suggestions: [] } : matchCustomer(row.buyer, customers),
    customers,
    products,
    lokasyon: usable.map((l) => ({ id: l.id, name: l.name, openedOn: l.openedAt ? istanbulDate(l.openedAt) : null })),
    defaultLokasyonId: usable.find((l) => l.id === preferred)?.id ?? null,
    // The Lokasyon of a confirmed sale can still change while none of its lines left stock (ADR-0011).
    canChangeLokasyon: confirmed && !row.archivedAt && lines.every((l) => !l.stockQuantity),
    lines: lines.map((l) => ({
      seq: l.seq,
      description: l.description,
      builtToOrder: l.productGroup === "Özel trafo",
      quantity: l.quantity,
      unit: l.unit,
      unitPrice: l.unitPrice,
      amount: l.amount,
      stockQuantity: l.stockQuantity,
      components: l.components,
      laborHours: l.laborHours,
      profit: costOf?.(l),
      ...(confirmed || l.productId ? { productId: l.productId, suggestions: [] } : matchProduct(l.description, prepared, learned)),
    })),
    recipes,
  };
}

export type InvoiceReview = NonNullable<Awaited<ReturnType<typeof invoiceReview>>>;

const amountText = z
  .string()
  .trim()
  .transform((v) => v.replace(",", "."))
  .refine((v) => /^\d+(\.\d+)?$/.test(v) && Number(v) > 0, { error: "Miktar ve fiyat sıfırdan büyük olmalı." });

const componentsInput = z.array(z.object({ productId: z.uuid(), quantity: amountText })).default([]);

// A line with stockQuantity moves its product; with components it is built from them (üretim tüketimi); else it only links.
const confirmInput = z.object({
  id: z.uuid(),
  customerId: z.union([z.uuid(), z.literal(newCustomer)], { error: "Müşteri seçin." }),
  lokasyonId: z.uuid().nullable(),
  materialsLokasyonId: z.uuid().nullable().default(null),
  lines: z.array(
    z.object({
      seq: z.number().int(),
      productId: z.uuid().nullable(),
      quantity: amountText.optional(), // edited on the sheet; omitted keeps the printed line
      unitPrice: amountText.optional(),
      stockQuantity: amountText.nullable(),
      components: componentsInput,
    }),
  ),
});
export type ConfirmInvoiceInput = z.input<typeof confirmInput>;

export async function confirmInvoice(headers: Headers, input: ConfirmInvoiceInput) {
  const data = parseInput(confirmInput, input);
  const actor = await requirePermission(headers, "finance.edit");
  const fromStock = data.lines.filter((l) => l.productId && l.stockQuantity);
  const built = data.lines.filter((l) => l.components.length);

  return db.transaction(async (tx) => {
    const [inv] = await tx.select().from(invoice).where(eq(invoice.id, data.id)).for("update");
    if (!inv) throw new UserError("Fatura bulunamadı.");
    if (!inv.ettn && inv.scenario !== proformaScenario) throw new UserError("Elle girilen fatura, PDF'i yüklenmeden onaylanamaz.");
    if (inv.archivedAt) throw new UserError("Arşivdeki fatura onaylanamaz; önce geri alın.");
    if (inv.status === "onaylandi") throw new UserError("Bu fatura zaten onaylandı.");
    const isReturn = inv.type === "IADE";
    const place = data.lokasyonId ? await tx.query.lokasyon.findFirst({ where: eq(lokasyon.id, data.lokasyonId) }) : null;
    if (data.lokasyonId && !place) throw new UserError("Lokasyon bulunamadı.");
    if (fromStock.length) {
      if (!place) throw new UserError(isReturn ? "İade gelen ürünler için Lokasyon seçin." : "Stoktan düşülecek satır var; Lokasyon seçin.");
      // Stock is not kept there yet: the sale is still recorded as that Lokasyon's, but no line may leave its stock.
      if (!place.openedAt) throw new UserError(`${place.name} açılış sayımı henüz yapılmadı; satırlar stoktan düşülemez. Satırlarda “Stoğa dokunma” seçin.`);
      await requirePermission(headers, isReturn ? "stock.receive" : "stock.out", data.lokasyonId!);
    }
    if (built.length) {
      if (isReturn) throw new UserError("İade faturasında malzemeden üretim seçilemez.");
      if (!data.materialsLokasyonId) throw new UserError("Malzemelerin çıktığı Lokasyonu seçin.");
      await requirePermission(headers, "stock.out", data.materialsLokasyonId);
    }
    const stored = new Map((await tx.select().from(invoiceLine).where(eq(invoiceLine.invoiceId, inv.id))).map((l) => [l.seq, l]));
    if (data.lines.length !== stored.size || data.lines.some((l) => !stored.has(l.seq))) throw new UserError("Faturanın her satırı için seçim yapın.");

    const c = await customerFor(tx, inv, data.customerId, actor.userId);
    let stockDocumentId: string | null = null;
    if (fromStock.length || built.length) {
      const reason = `${isReturn ? "İade faturası" : "Fatura"} ${inv.number} · ${c.name}`;
      const posted = await postDocumentIn(
        tx,
        { kind: "fatura", lokasyonId: fromStock.length ? data.lokasyonId : data.materialsLokasyonId, reference: inv.number, reason, userId: actor.userId, idempotencyKey: `fatura:${inv.id}` },
        [
          ...fromStock.map((l) => ({
            productId: l.productId!,
            lokasyonId: data.lokasyonId,
            direction: isReturn ? ("in" as const) : ("out" as const),
            quantity: l.stockQuantity!,
            type: isReturn ? ("satis_iadesi" as const) : ("satis_teslimati" as const),
            reason,
          })),
          ...built.flatMap((l) =>
            l.components.map((m) => ({ productId: m.productId, lokasyonId: data.materialsLokasyonId, direction: "out" as const, quantity: m.quantity, type: "uretim_tuketimi" as const, reason })),
          ),
        ],
      );
      stockDocumentId = posted.documentId;
    }

    // An edited quantity or price recomputes the line; the KDV-included total keeps its ratio to the net.
    const lines = data.lines.map((l) => {
      const was = stored.get(l.seq)!;
      const quantity = l.quantity ?? was.quantity;
      const unitPrice = l.unitPrice ?? was.unitPrice;
      const edited = Number(quantity) !== Number(was.quantity) || Number(unitPrice) !== Number(was.unitPrice);
      return { ...l, quantity, unitPrice, edited, amount: edited ? money(Number(quantity) * Number(unitPrice)) : was.amount };
    });
    for (const l of lines) {
      await tx
        .update(invoiceLine)
        .set({
          quantity: l.quantity,
          unitPrice: l.unitPrice,
          amount: l.amount,
          productId: l.productId,
          stockQuantity: l.productId ? l.stockQuantity : null,
          components: l.components.length ? l.components : null,
        })
        .where(and(eq(invoiceLine.invoiceId, inv.id), eq(invoiceLine.seq, l.seq)));
    }

    // Each built product remembers its materials per unit for the next invoice.
    const recipes = lines.filter((l) => l.productId && l.components.length);
    if (recipes.length) {
      await tx.delete(productComponent).where(inArray(productComponent.productId, recipes.map((l) => l.productId!)));
      await tx.insert(productComponent).values(
        recipes.flatMap((l) =>
          l.components.map((m) => ({ productId: l.productId!, componentId: m.productId, quantity: (Number(m.quantity) / Number(l.quantity)).toFixed(3) })),
        ),
      );
    }
    const net = lines.reduce((sum, l) => sum + Number(l.amount), 0);

    await tx
      .update(invoice)
      .set({
        status: "onaylandi",
        customerId: c.id,
        lokasyonId: data.lokasyonId, // kept even when nothing left stock: it says where the sale was made
        materialsLokasyonId: built.length ? data.materialsLokasyonId : null,
        stockDocumentId,
        confirmedAt: new Date(),
        confirmedBy: actor.userId,
        ...(lines.some((l) => l.edited) && {
          netAmount: money(net),
          totalAmount: money(Number(inv.netAmount) ? (Number(inv.totalAmount) * net) / Number(inv.netAmount) : net),
        }),
      })
      .where(eq(invoice.id, inv.id));
    const moved = [fromStock.length && `${fromStock.length} satır stok${isReturn ? "a geri girdi" : "tan düştü"}`, built.length && `${built.length} satır malzemeden üretildi`];
    await logActivity(tx, {
      entity: "fatura",
      entityId: inv.id,
      label: `${inv.number} · ${c.name}`,
      action: "onaylandi",
      detail: [moved.filter(Boolean).join(", ") || "Stok değişmedi", place && `Lokasyon: ${place.name}`].filter(Boolean).join(" · "),
      userId: actor.userId,
    });
    return { stockDocumentId };
  });
}

// An uploaded draft dated before `day`, not archived: history that only has to count in Satış.
const oldDraft = (day: string) => and(eq(invoice.status, "taslak"), isNull(invoice.archivedAt), isNotNull(invoice.ettn), lt(invoice.issuedOn, day));

export async function countOldDrafts(headers: Headers, before: string) {
  await requirePermission(headers, "finance.view");
  const [row] = await db.select({ n: count() }).from(invoice).where(oldDraft(before));
  return row.n;
}

// Confirms up to `limit` old drafts as they are: the buyer as Müşteri, no line linked to an Ürün, nothing from stock.
// Oldest first, so the newest invoice's name wins on the Müşteri. Says how many were confirmed and how many are left,
// so a screen can call it again: hundreds at once would outlast one request.
export async function confirmOldDrafts(headers: Headers, before: string, limit = 40) {
  await requirePermission(headers, "finance.edit");
  const drafts = await db
    .select({ id: invoice.id, customerId: invoice.customerId })
    .from(invoice)
    .where(oldDraft(before))
    .orderBy(asc(invoice.issuedOn), asc(invoice.number))
    .limit(limit + 1);
  for (const d of drafts.slice(0, limit)) {
    const lines = await db.select({ seq: invoiceLine.seq }).from(invoiceLine).where(eq(invoiceLine.invoiceId, d.id));
    await confirmInvoice(headers, { id: d.id, customerId: d.customerId ?? newCustomer, lokasyonId: null, lines: lines.map((l) => ({ seq: l.seq, productId: null, stockQuantity: null })) });
  }
  const confirmed = Math.min(drafts.length, limit);
  return { confirmed, more: drafts.length > limit };
}

// A confirmed sale's Lokasyon, changed after the fact (e.g. an older Karaköy sale confirmed as "stoğa dokunma" with
// no Lokasyon). Allowed only while none of its lines left stock, so nothing has to be reversed.
export async function setInvoiceLokasyon(headers: Headers, input: { id: string; lokasyonId: string }) {
  const data = parseInput(z.object({ id: z.uuid(), lokasyonId: z.uuid({ error: "Lokasyon seçin." }) }), input);
  const actor = await requirePermission(headers, "finance.edit");
  return db.transaction(async (tx) => {
    const [inv] = await tx.select().from(invoice).where(eq(invoice.id, data.id)).for("update");
    if (!inv) throw new UserError("Fatura bulunamadı.");
    if (inv.status !== "onaylandi" || inv.archivedAt) throw new UserError("Yalnızca onaylı, arşivde olmayan bir faturanın Lokasyonu değiştirilebilir.");
    const lines = await tx.select({ stockQuantity: invoiceLine.stockQuantity }).from(invoiceLine).where(eq(invoiceLine.invoiceId, inv.id));
    if (lines.some((l) => l.stockQuantity)) throw new UserError("Bu faturanın ürünleri stoktan düşülmüş; Lokasyonu değiştirmek için faturayı silip yeniden onaylayın.");
    const place = await tx.query.lokasyon.findFirst({ where: eq(lokasyon.id, data.lokasyonId) });
    if (!place) throw new UserError("Lokasyon bulunamadı.");
    if (inv.lokasyonId === place.id) return;
    const was = inv.lokasyonId ? await tx.query.lokasyon.findFirst({ where: eq(lokasyon.id, inv.lokasyonId) }) : null;
    await tx.update(invoice).set({ lokasyonId: place.id }).where(eq(invoice.id, inv.id));
    await logActivity(tx, {
      entity: "fatura",
      entityId: inv.id,
      label: `${inv.number} · ${inv.buyer.name}`,
      action: "duzenlendi",
      detail: `Lokasyon: ${was?.name ?? "seçilmemiş"} → ${place.name}`,
      userId: actor.userId,
    });
  });
}

// Gone for good: its lines and PDF with it; stock it moved goes back as a ters kayıt.
export async function deleteInvoice(headers: Headers, id: string) {
  const actor = await requirePermission(headers, "finance.edit");
  if (!isUuid(id)) throw new UserError("Fatura bulunamadı.");
  await db.transaction(async (tx) => {
    const [inv] = await tx.select().from(invoice).where(eq(invoice.id, id)).for("update");
    if (!inv) throw new UserError("Fatura bulunamadı.");
    const reason = `Fatura ${inv.number} silindi`;
    const documents = [inv.stockDocumentId, ...inv.correctionDocumentIds].filter((d) => d !== null);
    if (documents.length) {
      const moves = await tx.select().from(stockMovement).where(inArray(stockMovement.documentId, documents));
      // Movements someone already reversed by hand stay as they are.
      const reversed = moves.length
        ? new Set((await tx.select({ id: stockMovement.reversesId }).from(stockMovement).where(inArray(stockMovement.reversesId, moves.map((m) => m.id)))).map((r) => r.id))
        : new Set();
      const open = moves.filter((m) => !reversed.has(m.id));
      if (open.length) {
        await postDocumentIn(
          tx,
          { kind: "ters_kayit", lokasyonId: open[0].lokasyonId ?? inv.lokasyonId ?? inv.materialsLokasyonId, reference: inv.number, reason, userId: actor.userId, idempotencyKey: `fatura-sil:${id}` },
          open.map((m) => reversalLine(m, reason)),
        );
      }
    }
    await tx.delete(invoiceLine).where(eq(invoiceLine.invoiceId, id));
    await tx.delete(invoiceFile).where(eq(invoiceFile.invoiceId, id));
    await tx.delete(invoice).where(eq(invoice.id, id));
    await logActivity(tx, {
      entity: "fatura",
      entityId: id,
      label: `${inv.number} · ${inv.buyer.name}`,
      action: "silindi",
      detail: documents.length ? "Stok hareketleri ters kaydedildi" : null,
      userId: actor.userId,
    });
  });
}

const correctionInput = z.object({
  id: z.uuid(),
  materialsLokasyonId: z.uuid().nullable(),
  lines: z.array(
    z.object({
      seq: z.number().int(),
      components: componentsInput,
      laborHours: z
        .string()
        .trim()
        .transform((v) => v.replace(",", "."))
        .refine((v) => v === "" || (/^\d+(\.\d+)?$/.test(v) && Number(v) > 0), { error: "Saat sıfırdan büyük bir sayı olmalı; bilinmiyorsa boş bırakın." }),
    }),
  ),
});
export type MaterialsCorrection = z.input<typeof correctionInput>;

// Malzemeleri düzelt: a confirmed sale's built lines get the materials and hours that were really used. Only what
// changed moves stock: a material no longer listed comes back as a ters kayıt, a new or changed one goes out now.
export async function correctInvoiceMaterials(headers: Headers, input: MaterialsCorrection) {
  const data = parseInput(correctionInput, input);
  const actor = await requirePermission(headers, "finance.edit");
  return db.transaction(async (tx) => {
    const [inv] = await tx.select().from(invoice).where(eq(invoice.id, data.id)).for("update");
    if (!inv) throw new UserError("Fatura bulunamadı.");
    if (inv.status !== "onaylandi" || inv.archivedAt) throw new UserError("Yalnızca onaylı, arşivde olmayan bir satışın malzemeleri düzeltilebilir.");
    if (inv.type === "IADE") throw new UserError("İade faturasında malzeme olmaz.");
    const stored = await tx.select().from(invoiceLine).where(eq(invoiceLine.invoiceId, inv.id));
    const bySeq = new Map(stored.map((l) => [l.seq, l]));
    for (const l of data.lines) {
      const was = bySeq.get(l.seq);
      if (!was) throw new UserError("Fatura satırı bulunamadı.");
      if (was.stockQuantity && l.components.length) throw new UserError(`${was.seq}. satır stoktan satılmış; malzeme eklenemez.`);
      if (new Set(l.components.map((c) => c.productId)).size !== l.components.length) throw new UserError(`${was.seq}. satırda aynı malzeme iki kez yazılmış; tek satırda toplayın.`);
    }
    const changed = new Map(data.lines.map((l) => [l.seq, l]));
    const wanted = stored.flatMap((l) => changed.get(l.seq)?.components ?? l.components ?? []);

    // Keep every movement that still matches a listed material; reverse the rest, post what is missing.
    const documents = [inv.stockDocumentId, ...inv.correctionDocumentIds].filter((d) => d !== null);
    const moves = documents.length ? await tx.select().from(stockMovement).where(and(inArray(stockMovement.documentId, documents), eq(stockMovement.type, "uretim_tuketimi"), isNull(stockMovement.reversesId))) : [];
    const reversed = moves.length
      ? new Set((await tx.select({ id: stockMovement.reversesId }).from(stockMovement).where(inArray(stockMovement.reversesId, moves.map((m) => m.id)))).map((r) => r.id))
      : new Set();
    const open = moves.filter((m) => !reversed.has(m.id));
    const missing = wanted.filter((c) => {
      const kept = open.findIndex((m) => m.productId === c.productId && Math.abs(Math.abs(Number(m.quantity)) - Number(c.quantity)) < 1e-9);
      if (kept < 0) return true;
      open.splice(kept, 1);
      return false;
    });

    const lokasyonId = data.materialsLokasyonId ?? inv.materialsLokasyonId;
    const key = crypto.randomUUID();
    const reason = `Fatura ${inv.number} · malzemeler düzeltildi`;
    let posted: string | null = null;
    if (open.length) {
      await requirePermission(headers, "stock.out", open[0].lokasyonId!);
      await postDocumentIn(tx, { kind: "ters_kayit", lokasyonId: open[0].lokasyonId, reference: inv.number, reason, userId: actor.userId, idempotencyKey: `fatura-duzelt:${inv.id}:${key}:ters` }, open.map((m) => reversalLine(m, reason)));
    }
    if (missing.length) {
      if (!lokasyonId) throw new UserError("Malzemelerin çıktığı Lokasyonu seçin.");
      await requirePermission(headers, "stock.out", lokasyonId);
      const result = await postDocumentIn(
        tx,
        { kind: "fatura", lokasyonId, reference: inv.number, reason, userId: actor.userId, idempotencyKey: `fatura-duzelt:${inv.id}:${key}` },
        missing.map((c) => ({ productId: c.productId, lokasyonId, direction: "out" as const, quantity: c.quantity, type: "uretim_tuketimi" as const, reason })),
      );
      posted = result.documentId;
    }

    for (const l of data.lines) {
      const was = bySeq.get(l.seq)!;
      const laborHours = l.laborHours || null;
      await tx
        .update(invoiceLine)
        .set({ components: l.components.length ? l.components : null, laborHours })
        .where(and(eq(invoiceLine.invoiceId, inv.id), eq(invoiceLine.seq, l.seq)));
      if (!was.productId) continue;
      // The product remembers this job as its usual one, as a confirmation does.
      if (l.components.length) {
        await tx.delete(productComponent).where(eq(productComponent.productId, was.productId));
        await tx.insert(productComponent).values(l.components.map((m) => ({ productId: was.productId!, componentId: m.productId, quantity: (Number(m.quantity) / Number(was.quantity)).toFixed(3) })));
      }
      if (laborHours) {
        const values = { minutes: ((Number(laborHours) * 60) / Number(was.quantity)).toFixed(3), cost: null, updatedBy: actor.userId, updatedAt: new Date() };
        await tx.insert(productLabor).values({ productId: was.productId, ...values }).onConflictDoUpdate({ target: productLabor.productId, set: values });
      }
    }
    await tx
      .update(invoice)
      .set({ materialsLokasyonId: wanted.length ? lokasyonId : null, ...(posted && { correctionDocumentIds: [...inv.correctionDocumentIds, posted] }) })
      .where(eq(invoice.id, inv.id));
    await logActivity(tx, {
      entity: "fatura",
      entityId: inv.id,
      label: `${inv.number} · ${inv.buyer.name}`,
      action: "duzenlendi",
      detail: `Malzemeler düzeltildi: ${missing.length} çıkış, ${open.length} geri alındı`,
      userId: actor.userId,
    });
    return { posted: missing.length, reversed: open.length };
  });
}

const manualInput = z.object({
  proforma: z.boolean().default(false), // numbered PRF-…, confirmed without a PDF (ADR-0008)
  number: z.string().trim(),
  issuedOn: z.iso.date({ error: "Tarihi seçin." }),
  type: z.enum(["SATIS", "IADE"]),
  scenario: z.enum(["TEMELFATURA", "EARSIVFATURA"]),
  kdvRate: z.coerce.number().min(0).max(100),
  pricesIncludeKdv: z.boolean().default(false), // typed prices are KDV dahil; stored without KDV like every line
  customerId: z.uuid().nullable(),
  buyer: z.object({ name: z.string().trim(), taxId: z.string().trim() }),
  lines: z
    .array(
      z.object({
        description: z.string().trim().min(1, { error: "Açıklama yazın." }),
        quantity: amountText,
        unit: z.string().trim().min(1),
        unitPrice: amountText,
        productId: z.uuid().nullable(),
        stockQuantity: amountText.nullable().default(null),
        components: componentsInput,
      }),
    )
    .min(1, { error: "En az bir satır girin." }),
});
export type ManualInvoiceInput = z.input<typeof manualInput>;

export async function createManualInvoice(headers: Headers, input: ManualInvoiceInput) {
  const actor = await requirePermission(headers, "finance.edit");
  const data = parseInput(manualInput, input);
  if (!data.proforma && data.number.length < 3) throw new UserError("Fatura numarasını yazın.");
  let buyer: InvoiceBuyer;
  if (data.customerId) {
    const [c] = await db.select().from(customer).where(eq(customer.id, data.customerId));
    if (!c) throw new UserError("Müşteri bulunamadı.");
    buyer = { name: c.name, taxId: c.taxId, taxIdType: c.taxIdType === "TCKN" ? "TCKN" : "VKN", city: c.city, district: c.district, email: c.email };
  } else {
    if (!data.buyer.name || !/^\d{10,11}$/.test(data.buyer.taxId)) throw new UserError("Yeni müşteri için ad ve 10 haneli VKN ya da 11 haneli TCKN yazın.");
    buyer = { name: data.buyer.name, taxId: data.buyer.taxId, taxIdType: data.buyer.taxId.length === 11 ? "TCKN" : "VKN", city: "", district: "", email: null };
  }
  const { amounts: lineNets, net, total } = manualTotals(
    data.lines.map((l) => ({ quantity: Number(l.quantity), unitPrice: Number(l.unitPrice) })),
    data.kdvRate,
    data.pricesIncludeKdv,
  );
  const amounts = lineNets.map(money);
  const unitPrices = data.lines.map((l) => (Number(l.unitPrice) / (data.pricesIncludeKdv ? 1 + data.kdvRate / 100 : 1)).toFixed(4));

  return db.transaction(async (tx) => {
    const number = data.proforma ? await nextProformaNumber(tx, data.issuedOn.slice(0, 4)) : data.number;
    const [taken] = await tx.select({ id: invoice.id }).from(invoice).where(eq(invoice.number, number));
    if (taken) throw new UserError(`${number} numaralı fatura zaten var.`);
    const [added] = await tx
      .insert(invoice)
      .values({
        number,
        issuedOn: data.issuedOn,
        scenario: data.proforma ? proformaScenario : data.scenario,
        type: data.type,
        buyer,
        customerId: data.customerId,
        netAmount: money(net),
        totalAmount: money(total),
        uploadedBy: actor.userId,
      })
      .returning({ id: invoice.id });
    await tx.insert(invoiceLine).values(
      data.lines.map((l, i) => ({
        invoiceId: added.id,
        seq: i + 1,
        description: l.description,
        productName: productName(l.description),
        productGroup: productGroup(l.description),
        quantity: l.quantity,
        unit: l.unit,
        unitPrice: unitPrices[i],
        amount: amounts[i],
        productId: l.productId,
        stockQuantity: l.productId ? l.stockQuantity : null,
        components: l.productId && l.components.length ? l.components : null,
      })),
    );
    await logActivity(tx, { entity: "fatura", entityId: added.id, label: `${number} · ${buyer.name}`, action: "eklendi", detail: data.proforma ? "Proforma" : "Elle girildi", userId: actor.userId });
    return added.id;
  });
}

// PRF-2026-0001, PRF-2026-0002 … per year; a lock per year keeps two at once from taking the same number.
async function nextProformaNumber(tx: Tx, year: string) {
  await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${`proforma:${year}`}))`);
  const [last] = await tx
    .select({ number: invoice.number })
    .from(invoice)
    .where(sql`${invoice.number} like ${`PRF-${year}-%`}`)
    .orderBy(desc(invoice.number))
    .limit(1);
  const n = last ? Number(last.number.slice(-4)) + 1 : 1;
  return `PRF-${year}-${String(n).padStart(4, "0")}`;
}

// The proforma takes the upload's identity, file and totals and keeps its lines, stock and payments; the upload is deleted (ADR-0008).
export async function attachToProforma(headers: Headers, uploadedId: string, proformaId: string) {
  const actor = await requirePermission(headers, "finance.edit");
  if (!isUuid(uploadedId) || !isUuid(proformaId)) throw new UserError("Fatura bulunamadı.");
  await db.transaction(async (tx) => {
    const [up] = await tx.select().from(invoice).where(eq(invoice.id, uploadedId)).for("update");
    const [pro] = await tx.select().from(invoice).where(eq(invoice.id, proformaId)).for("update");
    if (!up?.ettn || up.status !== "taslak" || up.archivedAt) throw new UserError("Yalnız onay bekleyen yüklenmiş bir e-Fatura bağlanabilir.");
    if (pro?.scenario !== proformaScenario) throw new UserError("Proforma bulunamadı.");
    if (Math.abs(Number(up.netAmount) - Number(pro.netAmount)) > 1) {
      throw new UserError(`Tutarlar tutmuyor: e-Fatura ${up.netAmount} TL, proforma ${pro.netAmount} TL (KDV hariç). Önce proformayı düzeltin.`);
    }
    const [file] = await tx.select().from(invoiceFile).where(eq(invoiceFile.invoiceId, up.id));
    await tx.update(payment).set({ invoiceId: pro.id }).where(eq(payment.invoiceId, up.id));
    await tx.delete(invoiceFile).where(eq(invoiceFile.invoiceId, up.id));
    await tx.delete(invoiceLine).where(eq(invoiceLine.invoiceId, up.id));
    await tx.delete(invoice).where(eq(invoice.id, up.id));
    const { ettn, number, issuedOn, scenario, type, buyer, netAmount, totalAmount, fileName, fileSha256, rawText } = up;
    await tx
      .update(invoice)
      .set({ ettn, number, issuedOn, scenario, type, buyer, netAmount, totalAmount, fileName, fileSha256, rawText, customerId: pro.customerId ?? up.customerId })
      .where(eq(invoice.id, pro.id));
    if (file) await tx.insert(invoiceFile).values({ invoiceId: pro.id, bytes: file.bytes });
    await logActivity(tx, { entity: "fatura", entityId: pro.id, label: `${number} · ${buyer.name}`, action: "duzenlendi", detail: `${pro.number} proformasına bağlandı`, userId: actor.userId });
  });
}

// Another firm is just linked; its own VKN or "yeni" upserts the buyer, the newest confirmed invoice's name winning.
async function customerFor(tx: Tx, inv: typeof invoice.$inferSelect, choice: string, userId: string) {
  const { buyer } = inv;
  if (choice !== newCustomer) {
    const [picked] = await tx.select({ id: customer.id, name: customer.name, taxId: customer.taxId }).from(customer).where(eq(customer.id, choice));
    if (!picked) throw new UserError("Müşteri bulunamadı.");
    if (picked.taxId !== buyer.taxId) {
      await restoreCustomerIn(tx, picked.id, { userId: null, why: `Yeni fatura geldi: ${inv.number}` });
      return picked;
    }
  }
  const [before] = await tx.select({ name: customer.name }).from(customer).where(eq(customer.taxId, buyer.taxId));
  const [c] = await tx
    .insert(customer)
    .values({ taxId: buyer.taxId, taxIdType: buyer.taxIdType, name: buyer.name, city: buyer.city, district: buyer.district, email: buyer.email })
    .onConflictDoUpdate({
      target: customer.taxId,
      set: {
        name: sql`case when excluded.name <> '' then excluded.name else ${customer.name} end`,
        city: sql`case when excluded.city <> '' then excluded.city else ${customer.city} end`,
        district: sql`case when excluded.district <> '' then excluded.district else ${customer.district} end`,
        email: sql`coalesce(${customer.email}, excluded.email)`,
      },
      setWhere: sql`${customer.id} not in (select customer_id from invoice where status = 'onaylandi' and issued_on > ${inv.issuedOn})`,
    })
    .returning({ id: customer.id, name: customer.name });
  const customerRow = c ?? (await tx.select({ id: customer.id, name: customer.name }).from(customer).where(eq(customer.taxId, buyer.taxId)))[0];
  if (before) {
    await recordChanges(tx, customerRow.id, { name: before.name }, { name: customerRow.name }, { source: "fatura" });
  } else {
    await linkLeadsByTaxId(tx, buyer.taxId, customerRow);
    await logActivity(tx, { entity: "musteri", entityId: customerRow.id, label: customerRow.name, action: "eklendi", detail: "İlk faturasıyla", userId });
  }
  await restoreCustomerIn(tx, customerRow.id, { userId: null, why: `Yeni fatura geldi: ${inv.number}` });
  return customerRow;
}

// Null for invoices uploaded before PDFs were kept.
export async function invoicePdf(headers: Headers, id: string) {
  await requirePermission(headers, "finance.view");
  if (!isUuid(id)) return null;
  const [row] = await db
    .select({ bytes: invoiceFile.bytes, fileName: invoice.fileName })
    .from(invoiceFile)
    .innerJoin(invoice, eq(invoice.id, invoiceFile.invoiceId))
    .where(eq(invoiceFile.invoiceId, id));
  return row ?? null;
}
