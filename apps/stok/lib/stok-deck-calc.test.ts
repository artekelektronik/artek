import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  alimText,
  cardMenuFor,
  checksExplain,
  monthExplain,
  nowTasks,
  numbersCards,
  stockNumbers,
  tomorrowSentences,
  dailyRate,
  daysLeft,
  deadCandidates,
  lessonFor,
  lowerPrice,
  orderStockDeck,
  radarTopicFor,
  runoutCandidates,
  supplierWarning,
  suggestedQuantity,
  transferCandidates,
  weeklyStockSentences,
  withProductInfo,
  type DeadRow,
  type ProductRow,
  type VitrinRow,
} from "./stok-deck-calc";

const product = (over: Partial<ProductRow> = {}): ProductRow => ({
  id: "p1",
  code: "ART-ETD49",
  name: "ETD49 ferrit nüve",
  unit: "adet",
  isTradeGoods: true,
  total: 420,
  inTransit: 0,
  out90: 3420,
  minLevel: null,
  supplier: "Örnek Ferrit",
  lastPurchase: { on: "2026-09-14", quantity: 1500 },
  openCount: false,
  ...over,
});

describe("stok destesi: hız ve kalan gün", () => {
  test("daily rate over 90 days and days left floor", () => {
    assert.equal(dailyRate(3420), 38);
    assert.equal(daysLeft(420, 38), 11);
    assert.equal(daysLeft(420, 0), null);
  });

  test("suggested quantity covers eight weeks, rounded to tens for adet and a decimal for kg", () => {
    assert.equal(suggestedQuantity(38, "adet"), 2130);
    assert.equal(suggestedQuantity(0.1, "adet"), 6);
    assert.equal(suggestedQuantity(0.37, "kg"), 20.8);
  });
});

describe("stok destesi: alım adayları", () => {
  test("a product with fewer than 21 days left is dealt, soonest first; a slow one is not", () => {
    const rows = [product(), product({ id: "p2", code: "ART-T26", name: "T26x16 toroid", total: 2500, out90: 90 }), product({ id: "p3", code: "ART-RM10", name: "RM10 karkas", total: 20, out90: 900 })];
    const got = runoutCandidates(rows);
    assert.deepEqual(
      got.map((c) => [c.product.code, c.daysLeft, c.suggested]),
      [
        ["ART-RM10", 2, 560],
        ["ART-ETD49", 11, 2130],
      ],
    );
  });

  test("below the Kritik seviye with no pace: enough to get back above it", () => {
    const got = runoutCandidates([product({ out90: 0, total: 50, minLevel: 300 })]);
    assert.equal(got.length, 1);
    assert.equal(got[0].daysLeft, null);
    assert.equal(got[0].belowMin, true);
    assert.equal(got[0].suggested, 250);
  });

  test("the card text says how long it lasts and what is checked", () => {
    const [c] = runoutCandidates([product()]);
    const text = alimText(c, { vitrinStock: 0, depoStock: 420, priceAgeDays: 130, dealtRecently: false });
    assert.equal(text.title, "ETD49 ferrit nüve 11 güne biter, alım listesi hazır");
    assert.match(text.why, /günde ortalama 38 adet çıktı/);
    assert.match(text.why, /11 gün yeter/);
    assert.match(text.why, /Son alım 14 Eylül, 1.500 adet/);
    assert.deepEqual(
      text.checks.map((k) => k.ok),
      [true, true, true, true, false],
    );
    assert.match(text.checks[4].label, /Alış fiyatı 4 aydır güncellenmedi/);
    assert.equal(text.details.suggested, 2130);
  });
});

describe("stok destesi: Karaköy transferi", () => {
  const row = (over: Partial<VitrinRow> = {}): VitrinRow => ({
    product: { id: "p1", code: "ART-RM10", name: "RM10 bobin karkası", unit: "adet", isTradeGoods: true },
    vitrinStock: 4,
    vitrinOut90: 117, // 9 a week
    depoAvailable: 260,
    depoOut90: 0,
    ...over,
  });

  test("a vitrin with under two weeks of sales gets four weeks from the depo", () => {
    const [c] = transferCandidates([row()]);
    assert.equal(c.daysLeft, 3);
    assert.equal(c.suggested, 40);
  });

  test("the depo keeps its own three weeks; nothing to spare means no card", () => {
    assert.equal(transferCandidates([row({ depoAvailable: 30, depoOut90: 270 })]).length, 0); // depo needs 63
    const [c] = transferCandidates([row({ depoAvailable: 80, depoOut90: 270 })]);
    assert.equal(c.suggested, 17);
  });

  test("materials and products that do not sell from the vitrin are left alone", () => {
    assert.equal(transferCandidates([row({ product: { ...row().product, isTradeGoods: false } }), row({ vitrinOut90: 0 })]).length, 0);
  });
});

describe("stok destesi: ölü stok", () => {
  const dead = (over: Partial<DeadRow> = {}): DeadRow => ({
    product: { id: "p1", code: "ART-T26", name: "T26x16 toroid", unit: "adet", isTradeGoods: true },
    total: 1800,
    lastOutOn: "2026-05-29",
    firstOn: "2025-01-01",
    valueTl: 9000,
    ...over,
  });

  test("180 days without an exit is dead; the most valuable first; never-moved counts from its first record", () => {
    const got = deadCandidates([dead(), dead({ product: { ...dead().product, id: "p2", code: "ART-X" }, lastOutOn: "2026-11-01" }), dead({ product: { ...dead().product, id: "p3", code: "ART-Y" }, lastOutOn: null, valueTl: 20000 })], "2026-12-27");
    assert.deepEqual(
      got.map((c) => [c.row.product.code, c.idleDays]),
      [
        ["ART-Y", 725],
        ["ART-T26", 212],
      ],
    );
  });

  test("empty stock is never dead", () => {
    assert.equal(deadCandidates([dead({ total: 0 })], "2026-12-27").length, 0);
  });

  test("lower price takes 15 percent off, to two decimals", () => {
    assert.equal(lowerPrice("18"), "15.30");
    assert.equal(lowerPrice("0.4200"), "0.36");
    assert.equal(lowerPrice(null), null);
  });
});

describe("stok destesi: sıra, radar, ders, hafta", () => {
  test("fixed order: alım, transfer, ölü stok, radar, ders; older first within a kind", () => {
    const at = new Date("2026-12-27T06:00:00Z");
    const cards = [
      { kind: "ders" as const, forDay: "2026-12-27", createdAt: at },
      { kind: "alim" as const, forDay: "2026-12-27", createdAt: at },
      { kind: "radar" as const, forDay: "2026-12-27", createdAt: at },
      { kind: "alim" as const, forDay: "2026-12-26", createdAt: at },
      { kind: "olu_stok" as const, forDay: "2026-12-27", createdAt: at },
      { kind: "transfer" as const, forDay: "2026-12-27", createdAt: at },
    ];
    assert.deepEqual(
      orderStockDeck(cards).map((c) => `${c.kind}:${c.forDay.slice(8)}`),
      ["alim:26", "alim:27", "transfer:27", "olu_stok:27", "radar:27", "ders:27"],
    );
  });

  test("radar topics take turns day by day", () => {
    assert.deepEqual([radarTopicFor("2026-12-27"), radarTopicFor("2026-12-28"), radarTopicFor("2026-12-29"), radarTopicFor("2026-12-30"), radarTopicFor("2026-12-31")], ["fiyat", "rakip_stok", "haber", "taktik", "fiyat"]);
  });

  test("the lesson of the week is told with our numbers and ends in one thing to do", () => {
    const data = { products: 120, tradeTurnover: 2.1, materialTurnover: 5.4, dead: { count: 12, units: 1800, valueTl: 9000 }, noMinLevel: 41, belowMin: 3, runout: 2, topMovers: [{ name: "ETD49", share: 0.41 }] };
    const devir = lessonFor("2026-01-05", data);
    assert.equal(devir.key, "devir");
    assert.match(devir.text, /ticari mal 2,1 kez, malzeme 5,4 kez/);
    assert.match(devir.suggestion, /12 ürünü/);
    assert.equal(lessonFor("2026-01-12", data).key, "olu");
    assert.equal(lessonFor("2026-01-19", data).key, "emniyet");
    assert.equal(lessonFor("2026-01-26", data).key, "abc");
    assert.equal(lessonFor("2026-02-02", data).key, "devir");
  });

  test("the week in sentences, with one suggestion at the end", () => {
    const week = { alimClosed: 3, prevented: 1, transfers: 2, deadClosed: 1, deadMelted: 600, radar: 5, radarDeferred: 1, skipped: 0, deadNow: 13, runoutNow: 1 };
    const previous = { ...week, deadNow: 14 };
    const s = weeklyStockSentences(week, previous, { name: "ETD49 ferrit nüve", daysLeft: 11 });
    assert.equal(s[0], "Geçen hafta 3 alım kartı listeye girdi; 1 üründe mal kabul geldi, stoksuzluk önlendi.");
    assert.equal(s[1], "Karaköy'e 2 transfer desteden gitti.");
    assert.equal(s[2], "Ölü stok 14 üründen 13'e indi; 600 birim eridi.");
    assert.equal(s[3], "Radar 5 bulgu getirdi; 1 alım kararı ertelendi.");
    assert.equal(s.at(-1), "Öneri: ETD49 ferrit nüve 11 güne bitiyor; alımını bugün onayla.");
    assert.equal(weeklyStockSentences(week, previous, { name: "EE 12.5", daysLeft: 0 }).at(-1), "Öneri: EE 12.5 bugün bitiyor; alımını bugün onayla.");
  });

  test("the ⋯ menu offers each kind only what means something, five items at most", () => {
    const all = { canManageProducts: true, canFindFirms: true };
    assert.deepEqual(cardMenuFor("alim", true, all), ["duzenle", "hareketler", "kimler", "urun"]);
    assert.deepEqual(cardMenuFor("alim", true, { ...all, canManageProducts: false }), ["hareketler", "kimler", "urun"]);
    assert.deepEqual(cardMenuFor("transfer", true, all), ["hareketler", "kimler", "urun"]);
    assert.deepEqual(cardMenuFor("olu_stok", true, all), ["firma_bul", "duzenle", "hareketler", "kimler", "urun"]);
    assert.deepEqual(cardMenuFor("olu_stok", true, { canManageProducts: false, canFindFirms: false }), ["hareketler", "kimler", "urun"]);
    assert.deepEqual(cardMenuFor("radar", true, all), ["hareketler", "urun"]);
    assert.deepEqual(cardMenuFor("radar", false, all), []);
    assert.deepEqual(cardMenuFor("ders", false, all), []);
  });

  test("after Ürünü düzenle the card's rows read the product again and the supplier check turns green", () => {
    const card = { kind: "alim" as const, details: { unit: "adet", suggested: 380, supplier: null, minLevel: null }, checks: [{ label: "Yolda transfer yok", ok: true }, { label: supplierWarning, ok: false }] };
    const fixed = withProductInfo(card, { supplier: "Örnek Ferrit", minLevel: 200 });
    assert.equal(fixed.details.supplier, "Örnek Ferrit");
    assert.equal(fixed.details.minLevel, 200);
    assert.equal(fixed.details.suggested, 380);
    assert.deepEqual(fixed.checks, [{ label: "Yolda transfer yok", ok: true }]);
    // Saved without a supplier: the warning stays, once.
    const still = withProductInfo(card, { supplier: null, minLevel: 200 });
    assert.deepEqual(still.checks, [{ label: "Yolda transfer yok", ok: true }, { label: supplierWarning, ok: false }]);
  });

  test("Rakamlar: stock at the purchase price, the sale ÷ purchase index, and what is under cost; hidden without Finans", () => {
    const rates = { USD: 40, EUR: 45 };
    const rows = [
      { total: 100, price: { purchasePrice: "1", purchaseCurrency: "USD" as const, salePrice: "2", saleCurrency: "USD" as const } }, // 4.000 → 8.000
      { total: 10, price: { purchasePrice: "100", purchaseCurrency: "TRY" as const, salePrice: "80", saleCurrency: "TRY" as const } }, // 1.000 → 800, under cost
      { total: 5, price: { purchasePrice: "10", purchaseCurrency: "TRY" as const, salePrice: null, saleCurrency: "TRY" as const } }, // 50, no sale price
      { total: 0, price: { purchasePrice: "999", purchaseCurrency: "TRY" as const, salePrice: "999", saleCurrency: "TRY" as const } }, // not in stock
      { total: 3 },
    ];
    const n = stockNumbers(rows, rates, 2);
    assert.equal(n.products, 5);
    assert.equal(n.stocked, 4);
    assert.equal(n.purchaseTl, 5050);
    assert.equal(n.purchaseCounted, 3);
    assert.equal(n.saleTl, 8800);
    assert.equal(n.index, 8800 / 5000);
    assert.equal(n.indexCounted, 2);
    assert.equal(n.belowCost, 1);
    const cards = numbersCards(n, true);
    assert.equal(cards[0].value, "5 bin TL");
    assert.equal(cards[1].value, "4 çeşit");
    assert.equal(cards[1].note, "5 kayıtlı ürün · 2 ürünün fiyatı eksik");
    assert.equal(cards[2].value, "1,8×");
    assert.match(cards[2].note, /1 üründe satış alışın altında/);
    const hidden = numbersCards({ ...n, purchaseTl: null, saleTl: null, index: null }, false);
    assert.equal(hidden[0].value, "gizli");
    assert.equal(hidden[2].note, "Finans yetkisiyle görünür");
    assert.equal(hidden[1].value, "4 çeşit");
  });

  test("after the deck: what crosses a threshold within a week, and what stands still soon", () => {
    const today = "2026-12-27";
    const rows = [
      { id: "a", name: "ETD29", unit: "adet", total: 250, out90: 900, lastOutOn: "2026-12-20", firstOn: "2026-01-01" }, // 10/day → 25 days: crosses 21 in 5
      { id: "b", name: "EE25", unit: "adet", total: 210, out90: 900, lastOutOn: "2026-12-20", firstOn: "2026-01-01" }, // 21 days: tomorrow
      { id: "c", name: "Açık kart", unit: "adet", total: 210, out90: 900, lastOutOn: "2026-12-20", firstOn: "2026-01-01" }, // already on the deck
      { id: "d", name: "T26", unit: "adet", total: 1800, out90: 0, lastOutOn: "2026-07-05", firstOn: "2026-01-01" }, // idle 175 days: dead in 5
      { id: "e", name: "Sağlam", unit: "adet", total: 5000, out90: 90, lastOutOn: "2026-12-20", firstOn: "2026-01-01" },
    ];
    assert.deepEqual(tomorrowSentences(rows, today, { openProductIds: ["c"], laterCount: 1 }), [
      "EE25 yarın 21 gün sınırına iner; alım kartı düşecek.",
      "ETD29 5 güne 21 gün sınırına iner; alım kartı düşecek.",
      "T26 5 gün sonra ölü stok sayılacak (1.800 adet bekliyor).",
      "Sonra dediğin 1 kart yarın tekrar gelir.",
    ]);
    assert.deepEqual(tomorrowSentences([rows[4]], today, { openProductIds: [], laterCount: 0 }), ["Önümüzdeki 7 günde eşiği geçecek ürün görünmüyor; stok değişirse kart gün içinde düşer."]);
  });

  test("İstersen şimdi: only what moves and lacks a limit or a price, plus the list waiting for an order", () => {
    const rows = [
      { id: "a", name: "ETD49", out90: 500, minLevel: null },
      { id: "b", name: "EE25", out90: 100, minLevel: 200 },
      { id: "c", name: "Durgun", out90: 0, minLevel: null },
    ];
    const full = { purchasePrice: "1", salePrice: "2", salePriceA: "1.5", salePriceC: "3" };
    const prices = new Map([
      ["a", full],
      ["c", full],
    ]);
    const r = nowTasks(rows, prices, 2);
    assert.deepEqual(
      r.tasks.map((t) => [t.text, t.href]),
      [
        ["Alım listesinde 2 satır sipariş bekliyor.", "/stok/alim-listesi"],
        ["Son 90 günde çıkan 1 üründe kritik seviye girilmemiş (ETD49).", "/stok-durumu?kritik=yok"],
        ["Son 90 günde çıkan 1 ürünün satış fiyatı eksik; stok değeri ve kâr eksik hesaplanıyor.", "/urunler?fiyat=yok,satis_eksik"],
      ],
    );
    assert.equal(r.noMinMovers, 1);
    assert.equal(r.missingPriceMovers, 1);
    assert.deepEqual(nowTasks([rows[2], { ...rows[1], id: "a" }], prices, 0).tasks, []);
  });

  test("Ne yapabilirim: the side boxes explained from today's numbers, with one link per thing to do", () => {
    const tasks = nowTasks([{ id: "a", name: "ETD49", out90: 500, minLevel: null }], new Map(), 1).tasks;
    const m = monthExplain({ alimListed: 1, prevented: [], deadActed: 0, melted: [], transfers: 0, deferred: 0 }, tasks);
    assert.equal(m.why[0], "Bu ay 1 alım kartı listeye girdi; mal kabul henüz gelmedi.");
    assert.equal(m.why[1], "Bu ay ölü stok kartına karar verilmedi; eriyen yok.");
    assert.deepEqual(
      m.actions.map((a) => a.href),
      ["/stok/alim-listesi", "/mal-kabul"],
    );
    const c = checksExplain({ belowMin: 0, noMin: 255, noMinMovers: 18, onTheWay: 1, openCounts: 0, missingPrice: 121, missingPriceMovers: 6, movementsToday: 0 }, tasks);
    assert.equal(c.why[1], "Sınır girilmemiş 255 ürün; son 90 günde çıkan 18 tanesi önemli, kalanı zaten kıpırdamıyor.");
    assert.equal(c.why[4], "Fiyatı eksik 121 ürün; son 90 günde çıkan 6 tanesi için fiyat girilmezse stok değeri ve kâr eksik hesaplanır.");
    assert.deepEqual(
      c.actions.map((a) => a.href),
      ["/stok-durumu?kritik=yok", "/urunler?fiyat=yok,satis_eksik", "/transfer"],
    );
  });
});
