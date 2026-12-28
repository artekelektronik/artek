import type { Rates } from "./exchange-rates";
import { tlShort } from "./finance-calc";
import type { Unit } from "./quantity";
import { inTl, type Currency } from "./stock-value";

// Stok özeti: where the money in stock is, how fast it leaves, and what sits still. Pure: rows in, numbers out.
// Every amount is at the purchase price in TL; a product without a purchase price is counted, never valued.

export const dormantDays = 180;
export const windowDays = 90;

export type OverviewRow = {
  id: string;
  code: string;
  name: string;
  category: string;
  unit: Unit;
  total: number;
  out90: number;
  lastOutOn: string | null;
  firstOn: string | null;
  price?: { purchasePrice: string | null; purchaseCurrency: Currency; salePrice: string | null; saleCurrency: Currency };
};

export type OverviewItem = { id: string; code: string; name: string; category: string; unit: Unit; total: number; purchaseTl: number; out90: number; lastOutOn: string | null; idleDays: number | null };
export type OverviewCategory = { category: string; products: number; purchaseTl: number; saleTl: number; out90Tl: number; dormantTl: number; dormantCount: number; missingPurchase: number };

export type StockOverview = {
  today: string;
  products: number; // active products
  stocked: number; // with stock now
  missingPurchase: number; // stocked, no purchase price
  missingSale: number; // stocked, no B sale price
  missingAny: number; // stocked, at least one price missing
  purchaseTl: number;
  purchaseCounted: number;
  saleTl: number;
  saleCounted: number;
  marginTl: number; // sale − purchase over the products that have both
  marginCounted: number;
  belowCost: number;
  out90Tl: number; // what left in the last 90 days, at the purchase price
  monthlyOutTl: number;
  movers: number; // stocked products that left at all in 90 days
  monthsOfStock: number | null; // purchaseTl ÷ monthlyOutTl
  dormantTl: number; // stocked, nothing out for 180 days
  dormantCount: number;
  dormantShare: number | null; // of purchaseTl
  categories: OverviewCategory[];
  topValue: OverviewItem[];
  topDormant: OverviewItem[];
};

const daysSince = (on: string, today: string) => Math.round((Date.parse(today) - Date.parse(on)) / 86_400_000);

export function isDormant(r: Pick<OverviewRow, "total" | "lastOutOn" | "firstOn">, today: string) {
  if (r.total <= 0) return false;
  if (r.lastOutOn) return daysSince(r.lastOutOn, today) >= dormantDays;
  return r.firstOn !== null && daysSince(r.firstOn, today) >= dormantDays;
}

export function stockOverview(rows: OverviewRow[], rates: Pick<Rates, "USD" | "EUR"> | null, today: string): StockOverview {
  const stocked = rows.filter((r) => r.total > 0);
  const o = { products: rows.length, stocked: stocked.length, missingPurchase: 0, missingSale: 0, missingAny: 0, purchaseTl: 0, purchaseCounted: 0, saleTl: 0, saleCounted: 0, marginTl: 0, marginCounted: 0, belowCost: 0, out90Tl: 0, movers: 0, dormantTl: 0, dormantCount: 0 };
  const cats = new Map<string, OverviewCategory>();
  const items: (OverviewItem & { dormant: boolean })[] = [];
  for (const r of stocked) {
    const p = inTl(String(r.total), r.price?.purchasePrice, r.price?.purchaseCurrency, rates);
    const s = inTl(String(r.total), r.price?.salePrice, r.price?.saleCurrency, rates);
    const out = r.out90 > 0 ? (inTl(String(r.out90), r.price?.purchasePrice, r.price?.purchaseCurrency, rates) ?? 0) : 0;
    const dormant = isDormant(r, today);
    const c = cats.get(r.category) ?? { category: r.category, products: 0, purchaseTl: 0, saleTl: 0, out90Tl: 0, dormantTl: 0, dormantCount: 0, missingPurchase: 0 };
    c.products++;
    if (p === null) {
      o.missingPurchase++;
      c.missingPurchase++;
    } else {
      o.purchaseTl += p;
      o.purchaseCounted++;
      c.purchaseTl += p;
    }
    if (p === null || s === null) o.missingAny++;
    if (s === null) o.missingSale++;
    else {
      o.saleTl += s;
      o.saleCounted++;
      c.saleTl += s;
    }
    if (p !== null && s !== null) {
      o.marginTl += s - p;
      o.marginCounted++;
      if (s < p) o.belowCost++;
    }
    o.out90Tl += out;
    c.out90Tl += out;
    if (r.out90 > 0) o.movers++;
    if (dormant) {
      o.dormantCount++;
      c.dormantCount++;
      if (p !== null) {
        o.dormantTl += p;
        c.dormantTl += p;
      }
    }
    cats.set(r.category, c);
    if (p !== null) items.push({ id: r.id, code: r.code, name: r.name, category: r.category, unit: r.unit, total: r.total, purchaseTl: p, out90: r.out90, lastOutOn: r.lastOutOn, idleDays: r.lastOutOn ? daysSince(r.lastOutOn, today) : r.firstOn ? daysSince(r.firstOn, today) : null, dormant });
  }
  const byValue = (a: OverviewItem, b: OverviewItem) => b.purchaseTl - a.purchaseTl;
  const strip = (i: OverviewItem & { dormant: boolean }): OverviewItem => ({ id: i.id, code: i.code, name: i.name, category: i.category, unit: i.unit, total: i.total, purchaseTl: i.purchaseTl, out90: i.out90, lastOutOn: i.lastOutOn, idleDays: i.idleDays });
  const monthlyOutTl = o.out90Tl / (windowDays / 30);
  return {
    today,
    ...o,
    monthlyOutTl,
    monthsOfStock: monthlyOutTl > 0 ? o.purchaseTl / monthlyOutTl : null,
    dormantShare: o.purchaseTl > 0 ? o.dormantTl / o.purchaseTl : null,
    categories: [...cats.values()].sort((a, b) => b.purchaseTl - a.purchaseTl),
    topValue: items.sort(byValue).slice(0, 10).map(strip),
    topDormant: items
      .filter((i) => i.dormant)
      .sort(byValue)
      .slice(0, 10)
      .map(strip),
  };
}

const one = (v: number) => new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 1 }).format(v);
export const pct = (share: number) => `%${Math.round(share * 100)}`;
export const monthsText = (m: number | null) => (m === null ? "hesaplanamadı" : m >= 60 ? "60+ ay" : `${one(Math.round(m * 10) / 10)} ay`);

export type OverviewTile = { key: "deger" | "durgun" | "ay" | "fiyat"; label: string; value: string; note: string; href: string };

// The four tiles of the box on Stok · Genel bakış: short money for the box, full on the page. Amounts only with the Finans paneli.
export function overviewTiles(o: StockOverview, finance: boolean, money: (v: number) => string = tlShort): OverviewTile[] {
  const hidden = { value: "gizli", note: "Finans yetkisiyle görünür" };
  return [
    {
      key: "deger",
      label: "Stok değeri",
      href: "/stok/ozet",
      ...(finance ? { value: money(o.purchaseTl), note: o.saleCounted ? `alış fiyatıyla · satış fiyatıyla ${money(o.saleTl)}` : "alış fiyatıyla · satış fiyatı girilmiş ürün yok" } : hidden),
    },
    {
      key: "durgun",
      label: "Durgun stok",
      href: "/stok/ozet#durgun",
      ...(finance
        ? { value: money(o.dormantTl), note: o.dormantCount ? `${o.dormantShare === null ? "" : `${pct(o.dormantShare)} · `}${o.dormantCount} ürün 6 aydır çıkmadı` : "6 aydır çıkmayan ürün yok" }
        : { ...hidden, note: `${o.dormantCount} ürün 6 aydır çıkmadı · tutarı Finans yetkisiyle görünür` }),
    },
    {
      key: "ay",
      label: "Kaç aylık stok",
      href: "/stok/ozet",
      ...(finance ? { value: monthsText(o.monthsOfStock), note: o.monthlyOutTl > 0 ? `son 90 günde ayda ${money(o.monthlyOutTl)} çıktı` : "son 90 günde çıkış yok" } : hidden),
    },
    {
      key: "fiyat",
      label: "Fiyatı eksik",
      href: "/urunler?fiyat=yok,alis_eksik,satis_eksik",
      value: o.missingAny ? `${o.missingAny} ürün` : "yok",
      note: o.missingAny ? `alışı eksik ${o.missingPurchase} · satışı eksik ${o.missingSale} · değere katılmaz` : "stoktaki her ürünün iki fiyatı da var",
    },
  ];
}

