import assert from "node:assert/strict";
import { after, before, beforeEach, describe, test } from "node:test";
import { and, eq } from "drizzle-orm";
import { lokasyonIdsByName, openTestDatabase, resetTestDatabase, signedInAs, skipWithoutDatabase } from "./test-database";
import { addDays, istanbulDate, istanbulTimeOn } from "./time";

describe("Stok destesi", { skip: skipWithoutDatabase }, () => {
  let db: Awaited<ReturnType<typeof openTestDatabase>>;
  let schema: typeof import("../db/schema");
  let deck: typeof import("./stok-deck");
  let owner: Awaited<ReturnType<typeof signedInAs>>;
  let places: Awaited<ReturnType<typeof lokasyonIdsByName>>;
  const today = istanbulDate(new Date());

  before(async () => {
    db = await openTestDatabase();
    schema = await import("../db/schema");
    deck = await import("./stok-deck");
    places = await lokasyonIdsByName();
  });
  beforeEach(async () => {
    await resetTestDatabase();
    owner = await signedInAs(["admin"]);
    await db.insert(schema.userPanel).values({ userId: owner.user.id, panel: "finans", level: "duzenler" });
  });
  after(() => db.$client.end());

  let n = 0;
  async function item(code: string, name: string, over: Partial<typeof schema.product.$inferInsert> = {}) {
    const [p] = await db.insert(schema.product).values({ code, name, category: "Ferrit nüve", isTradeGoods: true, isMaterial: true, unit: "adet", showOnSite: false, ...over }).returning();
    return p;
  }
  async function move(productId: string, lokasyonId: string, type: "mal_kabul" | "satis_teslimati" | "uretim_tuketimi" | "acilis", quantity: number, day: string) {
    const [doc] = await db.insert(schema.stockDocument).values({ kind: type === "mal_kabul" ? "mal_kabul" : type === "acilis" ? "acilis" : "stok_cikisi", lokasyonId, userId: owner.user.id, idempotencyKey: `t-${n++}`, createdAt: istanbulTimeOn(day, "10:00:00") }).returning();
    await db.insert(schema.stockMovement).values({ documentId: doc.id, productId, lokasyonId, type, quantity: String(quantity), unit: "adet", userId: owner.user.id, createdAt: istanbulTimeOn(day, "10:00:00") });
  }
  const pile = (productId: string, lokasyonId: string, physical: number) => db.insert(schema.stock).values({ productId, lokasyonId, physical: String(physical) });

  // ETD49 at the depo running out, RM10 low at the vitrin with plenty at the depo, T26 standing still, EE25 fine.
  async function stockWorld() {
    const etd49 = await item("ART-ETD49", "ETD49 ferrit nüve", { minLevel: "300", supplier: "Örnek Ferrit" });
    await move(etd49.id, places["Çekmeköy İmalathane"], "acilis", 3840, addDays(today, -120));
    for (let d = 89; d >= 0; d -= 2) await move(etd49.id, places["Çekmeköy İmalathane"], "uretim_tuketimi", -76, addDays(today, -d));
    await pile(etd49.id, places["Çekmeköy İmalathane"], 420);
    const rm10 = await item("ART-RM10", "RM10 bobin karkası", { isMaterial: false });
    await move(rm10.id, places["Karaköy Mağaza"], "acilis", 121, addDays(today, -120));
    for (let d = 88; d >= 1; d -= 7) await move(rm10.id, places["Karaköy Mağaza"], "satis_teslimati", -9, addDays(today, -d));
    await pile(rm10.id, places["Karaköy Mağaza"], 4);
    await pile(rm10.id, places["Çekmeköy İmalathane"], 260);
    const t26 = await item("ART-T26", "T26x16 toroid", { isMaterial: false });
    await move(t26.id, places["Çekmeköy İmalathane"], "acilis", 2000, addDays(today, -400));
    await move(t26.id, places["Karaköy Mağaza"], "satis_teslimati", -200, addDays(today, -212));
    await pile(t26.id, places["Çekmeköy İmalathane"], 1800);
    const ee25 = await item("ART-EE25", "EE25 nüve");
    await move(ee25.id, places["Çekmeköy İmalathane"], "acilis", 2000, addDays(today, -120));
    for (let d = 85; d >= 0; d -= 5) await move(ee25.id, places["Çekmeköy İmalathane"], "uretim_tuketimi", -22, addDays(today, -d));
    await pile(ee25.id, places["Çekmeköy İmalathane"], 1600);
    await db.insert(schema.productPrice).values({ productId: t26.id, purchasePrice: "5", purchaseCurrency: "TRY", salePriceA: "12", salePrice: "15", salePriceC: "18", saleCurrency: "TRY", updatedBy: owner.user.id });
    return { etd49, rm10, t26, ee25 };
  }

  test("deals alım, transfer, ölü stok and the week's lesson in that order; nothing for a healthy product", async () => {
    const w = await stockWorld();
    const built = await deck.buildStockDeck(today);
    assert.equal(built.dealt, 4);
    const view = await deck.getStockDeck(owner.headers);
    assert.deepEqual(
      view.open.map((c) => [c.kind, c.productId]),
      [
        ["alim", w.etd49.id],
        ["transfer", w.rm10.id],
        ["olu_stok", w.t26.id],
        ["ders", null],
      ],
    );
    const alim = view.open[0];
    assert.equal(alim.title, "ETD49 ferrit nüve 11 güne biter, alım listesi hazır");
    assert.equal(alim.details.suggested, 2130);
    assert.match(alim.lesson, /Kaç gün yeter/);
    const transfer = view.open[1];
    assert.equal(transfer.details.suggested, 40);
    assert.equal(transfer.details.fromLokasyonId, places["Çekmeköy İmalathane"]);
    assert.equal(transfer.details.toLokasyonId, places["Karaköy Mağaza"]);
    const dead = view.open[2];
    assert.equal(dead.details.idleDays, 212);
    assert.equal(dead.details.suggestedPriceC, "15.30");
    assert.equal(dead.details.valueTl, 9000);
    // Running again deals nothing new.
    assert.equal((await deck.buildStockDeck(today)).dealt, 0);
  });

  // A stand-in for the model: quiet on the product named, a sourced finding on any other.
  const fakeRadar = (quietCode: string) =>
    ({
      beta: {
        messages: {
          create: async ({ messages }: { messages: { content: string }[] }) => {
            const quiet = String(messages[0].content).includes(`"kod":"${quietCode}"`);
            const text = JSON.stringify({ baslik: quiet ? "" : "Dağıtıcıda %20 ucuz, alımı oradan yap", bulgu: "TME 1.000 adette 0,31 $.", anlam: "Biz 0,42 $ alıyoruz.", oneri: "Sonraki alımı TME'den yap.", guven: "orta", kaynaklar: quiet ? [] : [{ baslik: "TME", url: "https://www.tme.eu/" }], hatirlat_gun: "", yeni_bir_sey_yok: quiet });
            return { stop_reason: "end_turn", content: [{ type: "text", text }] };
          },
        },
      },
    }) as unknown as import("@anthropic-ai/sdk").default;

  test("five a day: the radar fills what the stock rules leave, skips a quiet product for the next, and says so; open cards stop at ten", async () => {
    const w = await stockWorld();
    const built = await deck.buildStockDeck(today, { radarBudgetMs: 60_000, client: fakeRadar("ART-ETD49") });
    assert.equal(built.dealt, 5);
    assert.deepEqual(built.radar, { tried: 2, found: 1, quiet: 1, failed: 0, state: "calisti" });
    const view = await deck.getStockDeck(owner.headers);
    assert.deepEqual(
      view.open.map((c) => [c.kind, c.productId]),
      [
        ["alim", w.etd49.id],
        ["transfer", w.rm10.id],
        ["olu_stok", w.t26.id],
        ["radar", w.ee25.id],
        ["ders", null],
      ],
    );
    assert.equal(view.total, 5);
    assert.equal(view.doneToday.length, 0); // the quiet look is not a finished card
    assert.equal(view.radar, "Radar bugün 2 yere baktı: 1 bulgu destede (EE25 nüve) · ETD49 ferrit nüve: kaynaklı bir şey yok, sonrakine geçti.");
    const quiet = await db.select().from(schema.stockDeckCard).where(and(eq(schema.stockDeckCard.kind, "radar"), eq(schema.stockDeckCard.status, "atlandi")));
    assert.deepEqual(
      quiet.map((c) => [c.productId, c.skipReason]),
      [[w.etd49.id, "radar_sessiz"]],
    );
    // The quota is spent for today, even with the radar on.
    assert.equal((await deck.buildStockDeck(today, { radarBudgetMs: 60_000, client: fakeRadar("none") })).dealt, 0);
    // Nothing read: tomorrow adds up to five more, the radar looking at the products not yet looked at.
    const next = await deck.buildStockDeck(addDays(today, 1), { radarBudgetMs: 60_000, client: fakeRadar("none") });
    assert.ok(next.dealt >= 2 && next.dealt <= 3, `dealt ${next.dealt}`);
    assert.equal(next.radar.quiet, 0);
    assert.equal(next.open, 5 + next.dealt);
    const products = (await db.select().from(schema.stockDeckCard).where(eq(schema.stockDeckCard.kind, "radar"))).map((c) => c.productId);
    assert.equal(new Set(products).size, products.length); // never the same product twice within a month
  });

  test("a failed search stops the radar for the day and leaves the product free for the next run", async () => {
    const w = await stockWorld();
    const broken = { beta: { messages: { create: async () => { throw new Error("401 invalid x-api-key"); } } } } as unknown as import("@anthropic-ai/sdk").default;
    const built = await deck.buildStockDeck(today, { radarBudgetMs: 60_000, client: broken });
    assert.equal(built.dealt, 4);
    assert.deepEqual(built.radar, { tried: 1, found: 0, quiet: 0, failed: 1, state: "calisti" });
    const view = await deck.getStockDeck(owner.headers);
    assert.equal(view.radar, "Radar bugün 1 yere baktı: bulgu yok · 1 aramada hata.");
    // Tomorrow, with the API back, the same product is tried first: a failure said nothing about it.
    const next = await deck.buildStockDeck(addDays(today, 1), { radarBudgetMs: 60_000, client: fakeRadar("none") });
    assert.ok(next.radar.found >= 1);
    const found = await db.select().from(schema.stockDeckCard).where(and(eq(schema.stockDeckCard.kind, "radar"), eq(schema.stockDeckCard.status, "bekliyor"))).orderBy(schema.stockDeckCard.createdAt);
    assert.equal(found[0].productId, w.etd49.id);
  });

  test("Alım listesine ekle writes a list row; Geri al takes it back", async () => {
    const w = await stockWorld();
    await deck.buildStockDeck(today);
    const view = await deck.getStockDeck(owner.headers);
    const alim = view.open.find((c) => c.kind === "alim")!;
    await deck.addToPurchaseList(owner.headers, { id: alim.id, quantity: "2000" });
    const list = await deck.listPurchaseList(owner.headers);
    assert.deepEqual(
      list.open.map((r) => [r.code, r.quantity, r.note]),
      [["ART-ETD49", "2000.000", "Tedarikçi: Örnek Ferrit"]],
    );
    const after1 = await deck.getStockDeck(owner.headers);
    assert.equal(after1.doneToday[0].decision, "liste");
    assert.equal(after1.open.some((c) => c.productId === w.etd49.id), false);
    await deck.reopenStockCard(owner.headers, alim.id);
    assert.equal((await deck.listPurchaseList(owner.headers)).open.length, 0);
    const after2 = await deck.getStockDeck(owner.headers);
    assert.equal(after2.open[0].id, alim.id);
  });

  test("Transferi onayla posts a real sevk from the depo to the vitrin", async () => {
    const w = await stockWorld();
    await deck.buildStockDeck(today);
    const card = (await deck.getStockDeck(owner.headers)).open.find((c) => c.kind === "transfer")!;
    const transferId = await deck.approveTransfer(owner.headers, { id: card.id, quantity: "40" });
    const [t] = await db.select().from(schema.transfer).where(eq(schema.transfer.id, transferId));
    assert.equal(t.status, "yolda");
    const [depo] = await db.select().from(schema.stock).where(and(eq(schema.stock.productId, w.rm10.id), eq(schema.stock.lokasyonId, places["Çekmeköy İmalathane"])));
    assert.equal(depo.physical, "220.000");
    const kept = await deck.reopenStockCard(owner.headers, card.id);
    assert.match(kept[0], /Sevk kaydı kaldı/);
  });

  test("Fiyatı düşür saves the C price and Geri al restores it; Sonra comes back tomorrow, not today", async () => {
    const w = await stockWorld();
    await deck.buildStockDeck(today);
    const card = (await deck.getStockDeck(owner.headers)).open.find((c) => c.kind === "olu_stok")!;
    await deck.lowerDeadPrice(owner.headers, { id: card.id, price: "15,30" });
    let [price] = await db.select().from(schema.productPrice).where(eq(schema.productPrice.productId, w.t26.id));
    assert.equal(Number(price.salePriceC), 15.3);
    await deck.reopenStockCard(owner.headers, card.id);
    [price] = await db.select().from(schema.productPrice).where(eq(schema.productPrice.productId, w.t26.id));
    assert.equal(Number(price.salePriceC), 18);
    await deck.laterStockCard(owner.headers, card.id);
    assert.equal((await deck.buildStockDeck(today)).dealt, 0);
    await deck.buildStockDeck(addDays(today, 1));
    const again = await db.select().from(schema.stockDeckCard).where(and(eq(schema.stockDeckCard.kind, "olu_stok"), eq(schema.stockDeckCard.status, "bekliyor")));
    assert.deepEqual(
      again.map((c) => [c.productId, c.forDay]),
      [[w.t26.id, addDays(today, 1)]],
    );
  });

  test("the month counts a receipt after an alım card and exits after a dead-stock card", async () => {
    const w = await stockWorld();
    const day = addDays(today, -10);
    await db.insert(schema.stockDeckCard).values([
      { forDay: day, kind: "alim", refKey: w.ee25.id, productId: w.ee25.id, title: "EE25", why: "x", status: "yapildi", decision: "liste", decidedAt: istanbulTimeOn(day, "09:00:00"), decidedBy: owner.user.id },
      { forDay: day, kind: "olu_stok", refKey: w.t26.id, productId: w.t26.id, title: "T26", why: "x", status: "yapildi", decision: "firma_bul", decidedAt: istanbulTimeOn(day, "09:00:00"), decidedBy: owner.user.id },
    ]);
    await move(w.ee25.id, places["Çekmeköy İmalathane"], "mal_kabul", 1000, addDays(today, -3));
    await move(w.t26.id, places["Karaköy Mağaza"], "satis_teslimati", -300, addDays(today, -2));
    const month = await deck.monthStockResults(today, true);
    if (day.slice(0, 7) === today.slice(0, 7) || addDays(today, -3).slice(0, 7) === today.slice(0, 7)) {
      assert.deepEqual(month.prevented, ["EE25 nüve"]);
      assert.deepEqual(
        month.melted.map((m) => [m.name, m.units, m.valueTl]),
        [["T26x16 toroid", 300, 4500]],
      );
    }
  });
});
