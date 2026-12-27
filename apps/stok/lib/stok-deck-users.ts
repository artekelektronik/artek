import { and, desc, eq, gte, inArray, or, sql } from "drizzle-orm";
import { db } from "../db";
import { customer, invoice, product, stockDocument, stockMovement } from "../db/schema";
import { UserError } from "./errors";
import { requirePermission } from "./guard";
import { movementPrices } from "./stock-out-report";
import { rateDays } from "./stok-deck-calc";
import { addDays, istanbulDate, istanbulTimeOn } from "./time";

export type ProductUser = { name: string; kind: "satis" | "uretim"; units: number; times: number; lastOn: string; amountTl: number | null };

// Kimler kullandı: the last 90 days' exits of a product, the same ones the deck's daily pace is made of, grouped by who
// took them: the invoice's Müşteri for a sale or for a trafo built with it, else the exit as it was typed by hand.
// Units for everyone; amounts (TL, KDV hariç) only with the Finans paneli.
export async function productUsers(headers: Headers, productId: string, { now = new Date() } = {}) {
  const actor = await requirePermission(headers, "products.view");
  const since = istanbulTimeOn(addDays(istanbulDate(now), -rateDays));
  const [p] = await db.select({ id: product.id, name: product.name, unit: product.unit }).from(product).where(eq(product.id, productId));
  if (!p) throw new UserError("Ürün bulunamadı.");
  const moves = await db
    .select({
      id: stockMovement.id,
      type: stockMovement.type,
      quantity: stockMovement.quantity,
      productId: stockMovement.productId,
      createdAt: stockMovement.createdAt,
      documentId: stockDocument.id,
      documentKind: stockDocument.kind,
      customerName: sql<string | null>`coalesce(${customer.name}, ${invoice.buyer}->>'name')`,
    })
    .from(stockMovement)
    .innerJoin(stockDocument, eq(stockDocument.id, stockMovement.documentId))
    .leftJoin(invoice, or(eq(invoice.stockDocumentId, stockDocument.id), sql`${stockDocument.id} = any(${invoice.correctionDocumentIds})`))
    .leftJoin(customer, eq(customer.id, invoice.customerId))
    .where(and(eq(stockMovement.productId, productId), inArray(stockMovement.type, ["satis_teslimati", "uretim_tuketimi"]), sql`${stockMovement.quantity} < 0`, gte(stockMovement.createdAt, since)))
    .orderBy(desc(stockMovement.createdAt));
  const values = await movementPrices(actor, moves);
  const groups = new Map<string, ProductUser>();
  for (const m of moves) {
    const kind = m.type === "uretim_tuketimi" ? "uretim" : "satis";
    const name = m.customerName ?? (kind === "uretim" ? "Üretim (faturasız çıkış)" : "Satış (faturasız çıkış)");
    const key = `${kind}:${name}`;
    const units = Math.abs(Number(m.quantity));
    const amount = values?.[m.id]?.total ?? null;
    const g = groups.get(key) ?? { name, kind, units: 0, times: 0, lastOn: istanbulDate(m.createdAt), amountTl: null };
    g.units += units;
    g.times += 1;
    // No price on record (or no Finans) leaves the amount out rather than showing 0 TL.
    if (amount !== null) g.amountTl = (g.amountTl ?? 0) + amount;
    groups.set(key, g);
  }
  const rows = [...groups.values()].sort((a, b) => b.units - a.units);
  return { product: { name: p.name, unit: p.unit }, days: rateDays, finance: values !== undefined, rows, totalUnits: rows.reduce((s, r) => s + r.units, 0) };
}
