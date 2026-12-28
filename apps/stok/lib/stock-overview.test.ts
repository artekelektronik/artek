import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { dormantRule, dormantWhen, isDormant, monthsText, overviewTiles, stockOverview, type OverviewRow } from "./stock-overview";

const today = "2026-12-28";
const row = (o: Partial<OverviewRow> & { id: string }): OverviewRow => ({ code: o.id, name: o.id, category: "Ferrit nüve", unit: "adet", total: 0, out90: 0, lastOutOn: null, firstOn: "2026-01-01", ...o });
const price = (purchase: string | null, sale: string | null, cur: "TRY" | "USD" = "TRY") => ({ purchasePrice: purchase, purchaseCurrency: cur, salePrice: sale, saleCurrency: cur });

describe("stok özeti", () => {
  const rows: OverviewRow[] = [
    row({ id: "a", total: 100, out90: 30, lastOutOn: "2026-12-20", price: price("1", "2", "USD") }), // 4.000 → 8.000; 1.200 out
    row({ id: "b", total: 10, out90: 0, lastOutOn: "2026-05-01", price: price("100", "80") }), // 1.000 → 800, under cost, dormant
    row({ id: "c", category: "EMI filtre", total: 5, out90: 0, lastOutOn: null, firstOn: "2026-03-01", price: price("10", null) }), // 50, dormant, no sale price
    row({ id: "d", category: "EMI filtre", total: 7, out90: 2, lastOutOn: "2026-12-01", price: price(null, "5") }), // no purchase price
    row({ id: "e", total: 0, price: price("999", "999") }), // not in stock
    row({ id: "f", total: 3, lastOutOn: null, firstOn: "2026-12-10" }), // new, no prices
  ];
  const o = stockOverview(rows, { USD: 40, EUR: 45 }, today);

  test("money: purchase and sale value, the gap, what is under cost, what lacks a price", () => {
    assert.equal(o.products, 6);
    assert.equal(o.stocked, 5);
    assert.equal(o.purchaseTl, 5050);
    assert.equal(o.purchaseCounted, 3);
    assert.equal(o.saleTl, 8835);
    assert.equal(o.saleCounted, 3);
    assert.equal(o.marginTl, 8800 - 5000);
    assert.equal(o.marginCounted, 2);
    assert.equal(o.belowCost, 1);
    assert.deepEqual([o.missingPurchase, o.missingSale, o.missingAny], [2, 2, 3]);
  });

  test("movement: 90-day outflow at the purchase price, months of stock, dormant share", () => {
    assert.equal(o.out90Tl, 1200);
    assert.equal(o.monthlyOutTl, 400);
    assert.equal(o.movers, 2);
    assert.equal(o.monthsOfStock, 5050 / 400);
    assert.equal(o.dormantCount, 2);
    assert.equal(o.dormantTl, 1050);
    assert.equal(o.dormantShare, 1050 / 5050);
  });

  test("by category, richest first; top lists only with a purchase price", () => {
    assert.deepEqual(
      o.categories.map((c) => [c.category, c.products, c.purchaseTl, c.saleTl, c.out90Tl, c.dormantTl, c.dormantCount, c.missingPurchase]),
      [
        ["Ferrit nüve", 3, 5000, 8800, 1200, 1000, 1, 1],
        ["EMI filtre", 2, 50, 35, 0, 50, 1, 1],
      ],
    );
    assert.deepEqual(
      o.topValue.map((i) => [i.id, i.purchaseTl, i.idleDays]),
      [
        ["a", 4000, 8],
        ["b", 1000, 241],
        ["c", 50, 302],
      ],
    );
    assert.deepEqual(
      o.topDormant.map((i) => i.id),
      ["b", "c"],
    );
  });

  test("young records: until the oldest movement is 180 days old, dormant means never left since the opening", () => {
    const young: OverviewRow[] = [
      row({ id: "a", total: 100, out90: 30, lastOutOn: "2026-12-20", firstOn: "2026-11-01", price: price("1", "2") }),
      row({ id: "b", total: 10, lastOutOn: null, firstOn: "2026-11-03", price: price("100", "80") }),
      row({ id: "c", total: 5, lastOutOn: null, firstOn: "2026-12-01" }),
    ];
    const y = stockOverview(young, null, today);
    assert.deepEqual(y.rule, { kind: "never", since: "2026-11-01" });
    assert.deepEqual([y.dormantCount, y.dormantTl], [2, 1000]);
    assert.deepEqual(
      y.topDormant.map((i) => [i.id, i.idleDays]),
      [["b", 55]],
    );
    assert.equal(dormantWhen(y.rule), "açılıştan (1 Kasım) beri hiç çıkmadı");
    const t = overviewTiles(y, true);
    assert.equal(t[1].label, "Hiç çıkmayan");
    assert.equal(t[1].note, "%91 · 2 ürün açılıştan (1 Kasım) beri hiç çıkmadı");
    assert.equal(overviewTiles(y, false)[1].note, "2 ürün açılıştan (1 Kasım) beri hiç çıkmadı · tutarı Finans yetkisiyle görünür");
    assert.deepEqual(dormantRule([{ firstOn: "2026-07-01" }, { firstOn: null }], today), { kind: "idle", since: "2026-07-01" });
    assert.deepEqual(dormantRule([{ firstOn: null }], today), { kind: "never", since: null });
    assert.equal(o.rule.kind, "idle");
    assert.equal(overviewTiles(o, true)[1].label, "Durgun stok");
  });

  test("by Lokasyon: each pile valued where it sits, richest first, what is on the road last; the tile note names them", () => {
    const places = [
      { id: "k", name: "Karaköy Mağaza" },
      { id: "c", name: "Çekmeköy İmalathane" },
      { id: "y", name: "Yedek" },
    ];
    const rows: OverviewRow[] = [
      row({ id: "a", total: 100, lastOutOn: "2026-12-20", price: price("10", "20"), at: [{ lokasyonId: "k", quantity: 30 }, { lokasyonId: "c", quantity: 60 }] }), // 10 on the road
      row({ id: "b", total: 10, lastOutOn: "2026-05-01", price: price("100", "80"), at: [{ lokasyonId: "c", quantity: 10 }] }), // dormant
      row({ id: "d", total: 7, at: [{ lokasyonId: "k", quantity: 7 }] }), // no price
    ];
    const o = stockOverview(rows, null, today, places);
    assert.deepEqual(
      o.lokasyon.map((l) => [l.name, l.products, l.purchaseTl, l.saleTl, l.dormantTl, l.dormantCount, l.missingPurchase]),
      [
        ["Çekmeköy İmalathane", 2, 1600, 2000, 1000, 1, 0],
        ["Karaköy Mağaza", 2, 300, 600, 0, 1, 1], // d never left and is old enough: dormant, but unpriced
        ["Yolda", 1, 100, 200, 0, 0, 0],
      ],
    );
    assert.equal(overviewTiles(o, true)[0].note, "Çekmeköy İmalathane 2 bin TL · Karaköy Mağaza 300 TL · Yolda 100 TL");
  });

  test("dormant: nothing out for 180 days; a product that never left counts from its first movement", () => {
    assert.equal(isDormant({ total: 1, lastOutOn: "2026-07-01", firstOn: "2026-01-01" }, today), true);
    assert.equal(isDormant({ total: 1, lastOutOn: "2026-07-02", firstOn: "2026-01-01" }, today), false);
    assert.equal(isDormant({ total: 1, lastOutOn: null, firstOn: "2026-06-01" }, today), true);
    assert.equal(isDormant({ total: 1, lastOutOn: null, firstOn: null }, today), false);
    assert.equal(isDormant({ total: 0, lastOutOn: "2025-01-01", firstOn: "2024-01-01" }, today), false);
  });

  test("tiles: the four boxes, short money; hidden without Finans, counts still shown", () => {
    const t = overviewTiles(o, true);
    assert.deepEqual(
      t.map((x) => [x.label, x.value]),
      [
        ["Stok değeri", "5 bin TL"],
        ["Durgun stok", "1 bin TL"],
        ["Kaç aylık stok", "12,6 ay"],
        ["Fiyatı eksik", "3 ürün"],
      ],
    );
    assert.equal(t[1].note, "%21 · 2 ürün 6 aydır çıkmadı");
    assert.equal(t[2].note, "son 90 günde ayda 400 TL çıktı");
    assert.equal(t[3].note, "alışı eksik 2 · satışı eksik 2 · değere katılmaz");
    const h = overviewTiles(o, false);
    assert.deepEqual(
      h.map((x) => x.value),
      ["gizli", "gizli", "gizli", "3 ürün"],
    );
    assert.equal(h[1].note, "2 ürün 6 aydır çıkmadı · tutarı Finans yetkisiyle görünür");
    const still = stockOverview([rows[1]], null, today);
    assert.equal(overviewTiles(still, true)[2].value, "hesaplanamadı");
    assert.equal(overviewTiles(still, true)[2].note, "son 90 günde çıkış yok");
    assert.equal(monthsText(70), "60+ ay");
  });
});
