import { cache } from "react";
import { and, asc, eq, isNotNull, isNull, sql } from "drizzle-orm";
import { z } from "zod";
import { db, type Tx } from "../db";
import { logActivity } from "./activity";
import { product, productShelf, stockCount, stockCountLine, stockMovement, transfer, transferLine, unit } from "../db/schema";
import { isUniqueViolation, isUuid, parseInput, UserError } from "./errors";
import { requirePermission } from "./guard";
import { deleteUnusedImages } from "./product-image-files";
import { parseQuantity } from "./quantity";

const optionalText = z
  .string()
  .trim()
  .transform((value) => value || null)
  .nullish();

const productInput = z
  .object({
    code: z.string().trim().min(1, "Ürün kodu gerekli."),
    name: z.string().trim().min(1, "Ürün adı gerekli."),
    category: z.string().trim().min(1, "Kategori gerekli."),
    isTradeGoods: z.boolean(),
    isMaterial: z.boolean(),
    unit: z.enum(unit.enumValues, { error: "Birim seçin." }),
    showOnSite: z.boolean(),
    productType: optionalText,
    subCategory: optionalText,
    manufacturer: optionalText,
    manufacturerCode: optionalText,
    supplier: optionalText,
    supplierCountry: optionalText,
    minLevel: z.string().trim().nullish(),
    description: optionalText,
    images: z.array(z.string().trim().min(1)).default([]),
    datasheets: z.array(z.object({ label: z.string().trim().min(1), url: z.string().trim().min(1) })).default([]),
    // Raf kodu by Lokasyon id; an empty code removes it.
    shelves: z.record(z.uuid(), z.string().trim(), { error: "Raf kodu bilinmeyen bir Lokasyon için girildi." }).default({}),
  })
  .refine((p) => p.isTradeGoods || p.isMaterial, { error: "Ürün Ticari mal veya Malzeme (ya da ikisi) olmalı." });

export type ProductInput = z.input<typeof productInput>;

function parse(input: ProductInput) {
  const { minLevel, ...fields } = parseInput(productInput, input);
  // Kritik seviye follows the product's unit, like any quantity; empty means no warning.
  if (!minLevel) return { ...fields, minLevel: null };
  const level = parseQuantity(minLevel, fields.unit);
  if (!level.ok) throw new UserError(`Kritik seviye: ${level.error}`);
  return { ...fields, minLevel: level.value };
}

async function saveWith<T>(write: () => Promise<T>) {
  try {
    return await write();
  } catch (error) {
    if (isUniqueViolation(error, "product_code_unique")) throw new UserError("Bu ürün kodu zaten kullanılıyor.");
    throw error;
  }
}

async function replaceShelves(tx: Tx, productId: string, shelves: Record<string, string>) {
  await tx.delete(productShelf).where(eq(productShelf.productId, productId));
  const rows = Object.entries(shelves)
    .filter(([, rafKodu]) => rafKodu)
    .map(([lokasyonId, rafKodu]) => ({ productId, lokasyonId, rafKodu }));
  if (rows.length) await tx.insert(productShelf).values(rows);
}

const textFields = {
  code: "Kod",
  name: "Ad",
  category: "Kategori",
  unit: "Birim",
  productType: "Tip",
  subCategory: "Alt kategori",
  manufacturer: "Üretici",
  manufacturerCode: "Üretici kodu",
  supplier: "Tedarikçi",
  supplierCountry: "Tedarikçi ülkesi",
} as const;
const flagFields = { isTradeGoods: "Ticari mal", isMaterial: "Malzeme", showOnSite: "Sitede" } as const;
const longFields = { description: "Açıklama", images: "Görseller", datasheets: "Teknik belgeler" } as const;

type Fields = ReturnType<typeof parse>;
type Before = Omit<Fields, "shelves" | "images" | "datasheets"> & { images: string[]; datasheets: unknown };

// "Ad: EE 25 → EE 25/13/7; Görseller değişti". Short values with before and after, long ones only that they changed.
function describeChanges(before: Before, after: Fields, beforeShelves: Record<string, string>) {
  const shown = (value: string | null | undefined) => value || "—";
  const changes: string[] = [];
  for (const [field, label] of Object.entries(textFields) as [keyof typeof textFields, string][]) {
    if ((before[field] ?? null) !== (after[field] ?? null)) changes.push(`${label}: ${shown(before[field])} → ${shown(after[field])}`);
  }
  for (const [field, label] of Object.entries(flagFields) as [keyof typeof flagFields, string][]) {
    if (before[field] !== after[field]) changes.push(`${label}: ${after[field] ? "Evet" : "Hayır"}`);
  }
  if (Number(before.minLevel ?? -1) !== Number(after.minLevel ?? -1)) changes.push(`Kritik seviye: ${before.minLevel ? Number(before.minLevel) : "—"} → ${after.minLevel ? Number(after.minLevel) : "—"}`);
  for (const [field, label] of Object.entries(longFields) as [keyof typeof longFields, string][]) {
    if (JSON.stringify(before[field] ?? null) !== JSON.stringify(after[field] ?? null)) changes.push(`${label} değişti`);
  }
  const shelves = (all: Record<string, string>) => JSON.stringify(Object.entries(all).filter(([, code]) => code).sort());
  if (shelves(beforeShelves) !== shelves(after.shelves)) changes.push("Raf kodu değişti");
  return changes.join("; ");
}

const productLabel = (p: { code: string; name: string }) => `${p.code} ${p.name}`;

export async function createProduct(headers: Headers, input: ProductInput) {
  const actor = await requirePermission(headers, "products.manage");
  const { shelves, ...fields } = parse(input);
  return saveWith(() =>
    db.transaction(async (tx) => {
      const [created] = await tx.insert(product).values(fields).returning();
      await replaceShelves(tx, created.id, shelves);
      await logActivity(tx, { entity: "urun", entityId: created.id, label: productLabel(created), action: "eklendi", userId: actor.userId });
      return created;
    }),
  );
}

// For products with no site record, such as Malzeme entered during a count: off the site, with the next ART code unless given one.
export async function quickAddProduct(
  headers: Headers,
  input: Pick<ProductInput, "name" | "category" | "unit" | "isMaterial" | "isTradeGoods"> & { code?: string },
) {
  const [{ last }] = await db.select({ last: sql<number | null>`max(substring(${product.code} from '^ART-([0-9]+)$')::int)` }).from(product);
  const code = input.code?.trim() || `ART-${String((last ?? 0) + 1).padStart(4, "0")}`;
  return createProduct(headers, { ...input, code, showOnSite: false });
}

export async function updateProduct(headers: Headers, id: string, input: ProductInput) {
  const actor = await requirePermission(headers, "products.manage");
  const parsed = parse(input);
  const { shelves, ...fields } = parsed;
  const before = await db.query.product.findFirst({ where: eq(product.id, id), columns: { images: true } });
  await saveWith(() =>
    db.transaction(async (tx) => {
      // One unit per product, no conversions: once stock has moved, the unit is fixed.
      const current = await tx.query.product.findFirst({ where: eq(product.id, id) });
      if (current && current.unit !== fields.unit) {
        const moved = await tx.query.stockMovement.findFirst({ where: eq(stockMovement.productId, id), columns: { id: true } });
        if (moved) throw new UserError("Hareketi olan ürünün birimi değiştirilemez.");
      }
      await tx.update(product).set({ ...fields, updatedAt: new Date() }).where(eq(product.id, id));
      const oldShelves = await tx.select().from(productShelf).where(eq(productShelf.productId, id));
      await replaceShelves(tx, id, shelves);
      if (!current) return;
      const detail = describeChanges(current, parsed, Object.fromEntries(oldShelves.map((s) => [s.lokasyonId, s.rafKodu])));
      if (detail) await logActivity(tx, { entity: "urun", entityId: id, label: productLabel(fields), action: "duzenlendi", detail, userId: actor.userId });
    }),
  );
  await deleteUnusedImages((before?.images ?? []).filter((url) => !fields.images.includes(url)));
}

export async function setShowOnSite(headers: Headers, id: string, showOnSite: boolean) {
  const actor = await requirePermission(headers, "products.manage");
  await db.transaction(async (tx) => {
    const [row] = await tx.update(product).set({ showOnSite, updatedAt: new Date() }).where(eq(product.id, id)).returning();
    if (row) await logActivity(tx, { entity: "urun", entityId: id, label: productLabel(row), action: "duzenlendi", detail: `Sitede: ${showOnSite ? "Evet" : "Hayır"}`, userId: actor.userId });
  });
}

// Products are never deleted: archiving hides them from everyday lists and keeps their history.
export async function archiveProduct(headers: Headers, id: string) {
  const actor = await requirePermission(headers, "products.manage");
  // Archived products take no new movements, so documents still in progress must finish first.
  const [onTheWay] = await db
    .select({ id: transferLine.transferId })
    .from(transferLine)
    .innerJoin(transfer, eq(transfer.id, transferLine.transferId))
    .where(and(eq(transferLine.productId, id), eq(transfer.status, "yolda")))
    .limit(1);
  if (onTheWay) throw new UserError("Bu ürün yolda olan bir transferde; teslim alınmadan arşivlenemez.");
  const [inCount] = await db
    .select({ id: stockCountLine.countId })
    .from(stockCountLine)
    .innerJoin(stockCount, eq(stockCount.id, stockCountLine.countId))
    .where(and(eq(stockCountLine.productId, id), eq(stockCount.status, "taslak")))
    .limit(1);
  if (inCount) throw new UserError("Bu ürün açık bir sayımda; sayım kapanmadan arşivlenemez.");
  await db.transaction(async (tx) => {
    const [row] = await tx.update(product).set({ archivedAt: new Date(), updatedAt: new Date() }).where(eq(product.id, id)).returning();
    if (row) await logActivity(tx, { entity: "urun", entityId: id, label: productLabel(row), action: "arsivlendi", userId: actor.userId });
  });
}

export async function restoreProduct(headers: Headers, id: string) {
  const actor = await requirePermission(headers, "products.manage");
  await db.transaction(async (tx) => {
    const [row] = await tx.update(product).set({ archivedAt: null, updatedAt: new Date() }).where(eq(product.id, id)).returning();
    if (row) await logActivity(tx, { entity: "urun", entityId: id, label: productLabel(row), action: "geri_alindi", userId: actor.userId });
  });
}

export async function listProducts(headers: Headers, filters: { archived?: boolean }) {
  await requirePermission(headers, "products.view");
  return db
    .select()
    .from(product)
    .where(filters.archived ? isNotNull(product.archivedAt) : isNull(product.archivedAt))
    .orderBy(asc(product.code));
}

// Once per request: the Stok page and its Mal kabul sheet both ask.
export const listCategories = cache(async (headers: Headers) => {
  await requirePermission(headers, "products.view");
  const rows = await db.selectDistinct({ category: product.category }).from(product).orderBy(asc(product.category));
  return rows.map((r) => r.category);
});

export async function getProduct(headers: Headers, id: string) {
  await requirePermission(headers, "products.view");
  if (!isUuid(id)) return undefined;
  const found = await db.query.product.findFirst({ where: eq(product.id, id) });
  if (!found) return undefined;
  const shelves = await db.select().from(productShelf).where(eq(productShelf.productId, id));
  return { ...found, shelves: Object.fromEntries(shelves.map((s) => [s.lokasyonId, s.rafKodu])) };
}
