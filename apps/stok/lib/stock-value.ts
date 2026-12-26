// Pure calculations for Stok değeri; no database, so tests can import it directly.
import type { currency } from "../db/schema";
import { displayDecimal, normalizeDecimal } from "./decimal";
import type { Rates } from "./exchange-rates";
import { totalsByUnit } from "./overview-totals";
import type { Unit } from "./quantity";

export type Currency = (typeof currency.enumValues)[number];
// salePrice is B (Normal); salePriceA is A (Toptan), the lowest, and salePriceC is C (Perakende), all in saleCurrency.
export type Price = { purchasePrice: string | null; purchaseCurrency: Currency; salePrice: string | null; salePriceA?: string | null; salePriceC?: string | null; saleCurrency: Currency };

type PriceFields = { purchasePrice: string | null; salePriceA?: string | null; salePrice: string | null; salePriceC?: string | null };
export type PriceState = "yok" | "alis_eksik" | "satis_eksik" | "tamam";

// A sale price is complete only with all of A, B and C.
export function priceState(p: PriceFields | undefined): PriceState {
  const purchase = Boolean(p?.purchasePrice);
  const sale = Boolean(p?.salePriceA && p.salePrice && p.salePriceC);
  return purchase && sale ? "tamam" : !purchase && !sale ? "yok" : purchase ? "satis_eksik" : "alis_eksik";
}

// What /urunler?fiyat=yok,satis_eksik lists, among the given products.
export const missingSalePrice = (productIds: string[], prices: Map<string, PriceFields>) =>
  productIds.filter((id) => ["yok", "satis_eksik"].includes(priceState(prices.get(id)))).length;

// Empty is no price. "12,50", "12.50" and "1.234,50" are all accepted; returns the string the numeric column stores.
export function parsePrice(raw: string): string | null {
  if (!raw.trim()) return null;
  const text = normalizeDecimal(raw) ?? "";
  if (!/^\d+(\.\d{1,4})?$/.test(text) || Number(text) <= 0) throw new Error("Fiyat sıfırdan büyük bir sayı olmalı, virgülden sonra en çok 4 hane.");
  if (text.split(".")[0].replace(/^0+/, "").length > 10) throw new Error("Fiyat çok büyük.");
  return text;
}

export const displayPrice = (stored: string | null) => (stored ? displayDecimal(stored) : "");

// One product's prices as a screen shows them: formatted, with a currency to start from even when empty.
export function priceInfo(p: (PriceFields & { purchaseCurrency: Currency; saleCurrency: Currency }) | undefined) {
  return {
    state: priceState(p),
    purchasePrice: displayPrice(p?.purchasePrice ?? null),
    purchaseCurrency: p?.purchaseCurrency ?? "USD",
    salePriceA: displayPrice(p?.salePriceA ?? null),
    salePrice: displayPrice(p?.salePrice ?? null),
    salePriceC: displayPrice(p?.salePriceC ?? null),
    saleCurrency: p?.saleCurrency ?? "USD",
  };
}
export type PriceInfo = ReturnType<typeof priceInfo>;

export function inTl(quantity: string, price: string | null | undefined, currency: Currency | undefined, rates: Pick<Rates, "USD" | "EUR"> | null) {
  if (!price || !currency) return null;
  const rate = currency === "TRY" ? 1 : rates?.[currency];
  return rate ? Number(quantity) * Number(price) * rate : null;
}

function unitValue(row: { total: string; price: Price | undefined }, rates: Rates | null) {
  const purchase = inTl(row.total, row.price?.purchasePrice, row.price?.purchaseCurrency, rates);
  const sale = inTl(row.total, row.price?.salePrice, row.price?.saleCurrency, rates);
  const saleA = inTl(row.total, row.price?.salePriceA, row.price?.saleCurrency, rates);
  const saleC = inTl(row.total, row.price?.salePriceC, row.price?.saleCurrency, rates);
  return { purchase, sale, saleA, saleC };
}

type Row = { id: string; category: string; unit: Unit; stock: Record<string, { physical: string }>; inTransit: string; total: string };

// What is in stock per category and overall. A value counts only the products with that price; `counted` says how many.
export function stockSummary(rows: Row[], lokasyonIds: string[], prices: Map<string, Price>, rates: Rates | null) {
  const stocked = rows.filter((r) => Number(r.total) > 0);
  const add = (lines: Row[]) => {
    const values = lines.map((r) => unitValue({ total: r.total, price: prices.get(r.id) }, rates));
    const sum = (picked: (number | null)[]) => picked.reduce<number>((s, v) => s + (v ?? 0), 0);
    const both = values.filter((v) => v.purchase !== null && v.sale !== null);
    return {
      products: lines.length,
      units: totalsByUnit(lines, lokasyonIds),
      purchase: sum(values.map((v) => v.purchase)),
      sale: sum(values.map((v) => v.sale)),
      purchaseCounted: values.filter((v) => v.purchase !== null).length,
      saleCounted: values.filter((v) => v.sale !== null).length,
      saleA: sum(values.map((v) => v.saleA)),
      saleACounted: values.filter((v) => v.saleA !== null).length,
      saleC: sum(values.map((v) => v.saleC)),
      saleCCounted: values.filter((v) => v.saleC !== null).length,
      // Kâr only where both prices exist, or a missing alış fiyatı would read as profit.
      margin: both.reduce((s, v) => s + v.sale! - v.purchase!, 0),
      marginCounted: both.length,
    };
  };
  const names = [...new Set(stocked.map((r) => r.category))].sort((a, b) => a.localeCompare(b, "tr"));
  return { overall: add(stocked), categories: names.map((category) => ({ category, ...add(stocked.filter((r) => r.category === category)) })) };
}

// What a stock-out is worth: a sale at its sale price, material used in production at its purchase price. Null when the price is missing.
export function exitValue(type: string, quantity: string, price: Price | undefined, rates: Pick<Rates, "USD" | "EUR"> | null) {
  const amount = quantity.replace("-", "");
  if (type === "satis_teslimati") return inTl(amount, price?.salePrice, price?.saleCurrency, rates);
  if (type === "uretim_tuketimi") return inTl(amount, price?.purchasePrice, price?.purchaseCurrency, rates);
  return null;
}
