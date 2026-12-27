import assert from "node:assert/strict";
import { after, before, beforeEach, describe, test } from "node:test";
import { eq } from "drizzle-orm";
import { openTestDatabase, resetTestDatabase, signedInAs, skipWithoutDatabase } from "./test-database";
import { addDays, istanbulDate, istanbulTimeOn, weekStart } from "./time";

describe("Satış destesi", { skip: skipWithoutDatabase }, () => {
  let db: Awaited<ReturnType<typeof openTestDatabase>>;
  let schema: typeof import("../db/schema");
  let deck: typeof import("./sales-deck");
  let owner: Awaited<ReturnType<typeof signedInAs>>;
  const today = istanbulDate(new Date());

  before(async () => {
    db = await openTestDatabase();
    schema = await import("../db/schema");
    deck = await import("./sales-deck");
  });
  beforeEach(async () => {
    await resetTestDatabase();
    owner = await signedInAs(["admin"]);
    await db.insert(schema.userPanel).values({ userId: owner.user.id, panel: "musteri", level: "duzenler" });
  });
  after(() => db.$client.end());

  async function firm(name: string, taxId: string, extra: Partial<typeof schema.customer.$inferInsert> = {}) {
    const [c] = await db.insert(schema.customer).values({ taxId, taxIdType: "VKN", name, email: `${taxId}@ornek.example`, phone: "0212 000 00 00", ...extra }).returning();
    return c;
  }
  async function sale(customerId: string, issuedOn: string, productName: string, quantity: string, net = "1000") {
    const [i] = await db
      .insert(schema.invoice)
      .values({ number: `TST${issuedOn.replaceAll("-", "")}${Math.floor(Math.random() * 1000)}`, issuedOn, scenario: "EARSIVFATURA", type: "SATIS", status: "onaylandi", buyer: { name: "x", taxId: "1", taxIdType: "VKN", city: "", district: "", email: null }, customerId, netAmount: net, totalAmount: String(Number(net) * 1.2), uploadedBy: owner.user.id, confirmedAt: new Date(), confirmedBy: owner.user.id })
      .returning();
    await db.insert(schema.invoiceLine).values({ invoiceId: i.id, seq: 1, description: productName, productName, productGroup: "Ferrit nüve ve toroid", quantity, unit: "adet", unitPrice: "10", amount: net });
    return i;
  }

  test("deals in the fixed order: talep, teklif, tekrar alım, geri kazan, sessiz, aday", async () => {
    const repeat = await firm("TEKRAR ELEKTRONİK SAN. LTD", "1000000001");
    for (const d of [-135, -90, -45]) await sale(repeat.id, addDays(today, d), "ETD49", "500");
    const lapsed = await firm("GERİ KAZAN PANO A.Ş.", "1000000002");
    for (const d of [-400, -300, -200]) await sale(lapsed.id, addDays(today, d), "T-1", "10", "5000");
    await db.insert(schema.quoteRequest).values([
      { name: "Deneme Güç", contact: "deneme@guc.example", message: "ETD49 500 adet lazım", subject: "ETD49" },
      { name: "Sessiz Firma", contact: "sessiz@firma.example", message: "trafo", channel: "form", status: "yanitlandi", statusAt: istanbulTimeOn(addDays(today, -20)), createdAt: istanbulTimeOn(addDays(today, -22)) },
    ]);
    await db.insert(schema.quote).values({ title: "400VA trafo", customer: "Deneme Trafo", quantity: "30", materials: [], unitPrice: "600", createdBy: owner.user.id, sentOn: addDays(today, -8) });
    await db.insert(schema.lead).values({ name: "Aday Otomasyon", normName: "aday otomasyon", status: "ulasildi", contact: { phone: "0216 000 00 00" } });

    const built = await deck.buildDeck(today, null);
    assert.equal(built.dealt, 6);
    const view = await deck.getDeck(owner.headers, { cached: false });
    assert.deepEqual(
      view.open.map((c) => [c.kind, c.owner, c.name]),
      [
        ["talep", "yazi", "Deneme Güç"],
        ["teklif", "yazi", "Deneme Trafo"],
        ["tekrar_alim", "yazi", "TEKRAR ELEKTRONİK"],
        ["geri_kazan", "telefon", "GERİ KAZAN PANO"],
        ["sessiz", "yazi", "Sessiz Firma"],
        ["aday", "telefon", "Aday Otomasyon"],
      ],
    );
    const tekrar = view.open.find((c) => c.kind === "tekrar_alim")!;
    assert.match(tekrar.why, /ETD49 ürününü genelde 45 günde bir alıyorlar \(3 sipariş\); son alımdan 45 gün geçti/);
    assert.match(tekrar.body!, /^Merhaba TEKRAR ELEKTRONİK,/);
    assert.ok(tekrar.checks.some((k) => k.ok && k.label === "Rakip ya da kısıtlı firma değil"));
    const teklif = view.open.find((c) => c.kind === "teklif")!;
    assert.match(teklif.why, /8 gündür cevap yok/);
    assert.equal(view.minutesLeft, 3 + 2 + 2 + 3 + 2 + 3);
    // Building again deals nothing new.
    assert.equal((await deck.buildDeck(today, null)).dealt, 0);
  });

  test("Gönder closes for good and marks the Talep answered; Sonra comes back the next day; Atla stays closed", async () => {
    await someoneBoughtToday();
    const [r] = await db.insert(schema.quoteRequest).values({ name: "Deneme Güç", contact: "deneme@guc.example", message: "ETD49 500 adet" }).returning();
    const c = await firm("SONRA SANAYİ", "1000000003");
    for (const d of [-400, -300, -200]) await sale(c.id, addDays(today, d), "T-1", "10", "5000");
    await deck.buildDeck(today, null);
    let view = await deck.getDeck(owner.headers, { cached: false });
    const talep = view.open.find((k) => k.kind === "talep")!;
    const geri = view.open.find((k) => k.kind === "geri_kazan")!;

    await deck.sendCard(owner.headers, { id: talep.id, subject: "Cevap", body: "Merhaba" });
    await deck.laterCard(owner.headers, geri.id);
    view = await deck.getDeck(owner.headers, { cached: false });
    assert.deepEqual(view.open, []);
    assert.equal(view.doneToday.length, 2);
    assert.equal(view.streak.todayDone, true);
    const [req] = await db.select().from(schema.quoteRequest).where(eq(schema.quoteRequest.id, r.id));
    assert.equal(req.status, "yanitlandi");
    await assert.rejects(deck.sendCard(owner.headers, { id: talep.id, subject: "x", body: "y" }), /zaten kapatıldı/);

    // Tomorrow: the postponed call is dealt again, the sent request is not.
    const tomorrow = addDays(today, 1);
    assert.equal((await deck.buildDeck(tomorrow, null)).dealt, 1);
    const cards = await db.select().from(schema.deckCard).where(eq(schema.deckCard.forDay, tomorrow));
    assert.deepEqual(cards.map((k) => k.kind), ["geri_kazan"]);
    await deck.skipCard(owner.headers, { id: cards[0].id, reason: "ilgisiz" });
    assert.equal((await deck.buildDeck(addDays(today, 2), null)).dealt, 0);
  });

  test("Geri al: a card closed by Atla or Sonra is open again today, in its old place; Gönder's request mark is undone", async () => {
    await someoneBoughtToday();
    const [r] = await db.insert(schema.quoteRequest).values({ name: "Deneme Güç", contact: "deneme@guc.example", message: "ETD49 500 adet" }).returning();
    const c = await firm("GERİ AL SANAYİ", "1000000006");
    for (const d of [-400, -300, -200]) await sale(c.id, addDays(today, d), "T-1", "10", "5000");
    await deck.buildDeck(today, null);
    let view = await deck.getDeck(owner.headers, { cached: false });
    const talep = view.open.find((k) => k.kind === "talep")!;
    const geri = view.open.find((k) => k.kind === "geri_kazan")!;
    const order = view.open.map((k) => k.id);

    // Atla by mistake, then Geri al: back at the top, nothing dealt for tomorrow.
    await deck.skipCard(owner.headers, { id: talep.id, reason: "ilgisiz" });
    await deck.reopenCard(owner.headers, talep.id);
    view = await deck.getDeck(owner.headers, { cached: false });
    assert.deepEqual(view.open.map((k) => k.id), order);
    assert.equal(view.doneToday.length, 0);
    assert.equal(view.open[0].skipReason, null);

    // Sonra on a card carried over from yesterday waits until tomorrow; Geri al brings it back today, once.
    await db.update(schema.deckCard).set({ forDay: addDays(today, -1) }).where(eq(schema.deckCard.id, geri.id));
    await deck.laterCard(owner.headers, geri.id);
    assert.equal((await deck.buildDeck(today, null)).dealt, 0);
    await deck.reopenCard(owner.headers, geri.id);
    view = await deck.getDeck(owner.headers, { cached: false });
    assert.deepEqual(view.open.map((k) => k.id), order);
    assert.equal((await deck.buildDeck(addDays(today, 1), null)).dealt, 0);

    // Gönder, then Geri al: the request is "yeni" again and the note it wrote is gone.
    await deck.sendCard(owner.headers, { id: talep.id, subject: "Cevap", body: "Merhaba" });
    assert.equal((await db.select().from(schema.quoteRequest).where(eq(schema.quoteRequest.id, r.id)))[0].status, "yanitlandi");
    await deck.reopenCard(owner.headers, talep.id);
    assert.equal((await db.select().from(schema.quoteRequest).where(eq(schema.quoteRequest.id, r.id)))[0].status, "yeni");
    await assert.rejects(deck.reopenCard(owner.headers, talep.id), /zaten açık/);

    // Aradım → ilgilenmiyor, then Geri al: note and outcome gone, the status stays and is said.
    await deck.calledCard(owner.headers, { id: geri.id, outcome: "ilgilenmiyor" });
    const kept = await deck.reopenCard(owner.headers, geri.id);
    assert.match(kept[0], /ilgilenmiyor/);
    assert.deepEqual(await db.select().from(schema.customerNote).where(eq(schema.customerNote.customerId, c.id)), []);
    const [k] = await db.select().from(schema.deckCard).where(eq(schema.deckCard.id, geri.id));
    assert.equal(k.status, "bekliyor");
    assert.equal(k.callOutcome, null);
  });

  // Geri kazan counts idle days from the newest invoice, so a sale today makes the old regulars lapsed.
  async function someoneBoughtToday() {
    const other = await firm("BUGÜN ALAN A.Ş.", "1000000099");
    await sale(other.id, today, "T-9", "1");
  }

  test("Aradım writes the outcome on the card and the firm's notes; ilgilenmiyor changes the firm's status", async () => {
    await someoneBoughtToday();
    const c = await firm("ARANAN PANO", "1000000004", { email: null });
    for (const d of [-400, -300, -200]) await sale(c.id, addDays(today, d), "T-1", "10", "5000");
    await deck.buildDeck(today, null);
    const [k] = await db.select().from(schema.deckCard).where(eq(schema.deckCard.customerId, c.id));
    assert.equal(k.owner, "telefon");
    await deck.calledCard(owner.headers, { id: k.id, outcome: "ilgilenmiyor" });
    const [after] = await db.select().from(schema.deckCard).where(eq(schema.deckCard.id, k.id));
    assert.equal(after.status, "arandi");
    assert.equal(after.callOutcome, "ilgilenmiyor");
    const [row] = await db.select().from(schema.customer).where(eq(schema.customer.id, c.id));
    assert.equal(row.status, "ilgilenmiyor");
    const notes = await db.select().from(schema.customerNote).where(eq(schema.customerNote.customerId, c.id));
    assert.match(notes[0].body, /^Arandı .*İlgilenmiyor/);
  });

  test("a firm on Ürün fırsatları's paylaşım kapalı list fails the restricted check on its card", async () => {
    await someoneBoughtToday();
    const c = await firm("KAPALI PANO", "1000000005", { email: null });
    for (const d of [-400, -300, -200]) await sale(c.id, addDays(today, d), "T-1", "10", "5000");
    await db.insert(schema.firmRestriction).values({ normName: "kapali pano", customerId: c.id, reason: "Rakip · Bilgi paylaşma" });
    await deck.buildDeck(today, null);
    const [k] = await db.select().from(schema.deckCard).where(eq(schema.deckCard.customerId, c.id));
    const check = k.checks.find((x) => x.label.startsWith("Paylaşım kapalı"));
    assert.equal(check?.ok, false);
    assert.equal(check?.label, "Paylaşım kapalı: Rakip · Bilgi paylaşma");
  });

  test("Karaköy: a sale is recorded and closed; a referral lands in the deck at once", async () => {
    await deck.addShopVisit(owner.headers, { name: "Numune Güç", contact: "", message: "2 adet EE42 nüve", came: "geldi", result: "satildi" });
    await deck.addShopVisit(owner.headers, { name: "0532 000 00 00", contact: "", message: "1 kVA trafo sardırmak istiyor", came: "aradi", result: "yonlendirildi" });
    const rows = await db.select().from(schema.quoteRequest).orderBy(schema.quoteRequest.createdAt);
    assert.deepEqual(rows.map((r) => [r.source, r.channel, r.status, r.subject]), [
      ["karakoy", "magaza", "kapandi", "Mağazada satıldı"],
      ["karakoy", "telefon", "yeni", "Fabrikaya yönlendirildi"],
    ]);
    const view = await deck.getDeck(owner.headers, { cached: false });
    assert.deepEqual(view.open.map((c) => [c.kind, c.owner, c.to]), [["talep", "telefon", "0532 000 00 00"]]);
  });

  test("month results count an invoice after a sent card; weekly summary is queued on Monday only", async () => {
    await someoneBoughtToday();
    const c = await firm("SONUÇ ELEKTRONİK", "1000000005");
    for (const d of [-400, -300, -200]) await sale(c.id, addDays(today, d), "T-1", "10", "5000");
    await deck.buildDeck(today, null);
    const [k] = await db.select().from(schema.deckCard).where(eq(schema.deckCard.customerId, c.id));
    await deck.calledCard(owner.headers, { id: k.id, outcome: "cevap_geldi" });
    await db.update(schema.deckCard).set({ decidedAt: istanbulTimeOn(addDays(today, -3)) }).where(eq(schema.deckCard.id, k.id));
    await sale(c.id, today, "T-1", "10", "38000");
    const view = await deck.getDeck(owner.headers, { cached: false });
    assert.equal(view.month.count, 1);
    assert.equal(view.month.amount, null); // no Finans paneli
    assert.deepEqual(view.month.names, ["SONUÇ ELEKTRONİK (geri kazan kartı)"]);

    const monday = weekStart(today);
    assert.deepEqual(await deck.queueWeeklySalesSummary(istanbulTimeOn(addDays(monday, 2), "09:00:00")), []);
    assert.deepEqual(await deck.queueWeeklySalesSummary(istanbulTimeOn(monday, "09:00:00")), ["satis_haftalik"]);
    assert.deepEqual(await deck.queueWeeklySalesSummary(istanbulTimeOn(monday, "10:00:00")), []); // once a week
    const [mail] = await db.select().from(schema.notification);
    assert.deepEqual(mail.recipients, [owner.user.email]);
    assert.match(mail.subject, /^Haftanın satış özeti: /);
    assert.match(mail.body, /Önceki haftaya göre/);
  });

  test("needs the Müşteri paneli", async () => {
    const someone = await signedInAs(["muhendis"]);
    await assert.rejects(deck.getDeck(someone.headers));
  });
});
