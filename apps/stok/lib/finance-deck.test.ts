import assert from "node:assert/strict";
import { after, before, beforeEach, describe, test } from "node:test";
import { eq } from "drizzle-orm";
import { openTestDatabase, resetTestDatabase, signedInAs, skipWithoutDatabase } from "./test-database";
import { addDays, istanbulDate } from "./time";

describe("Finans destesi", { skip: skipWithoutDatabase }, () => {
  let db: Awaited<ReturnType<typeof openTestDatabase>>;
  let schema: typeof import("../db/schema");
  let deck: typeof import("./finance-deck");
  let owner: Awaited<ReturnType<typeof signedInAs>>;
  // Cards are closed at the real time, so the tests that close them run on the real day; the month's goal row is
  // left empty there, so no gidişat or ay kapanışı card gets in the way.
  const now = new Date();
  const today = istanbulDate(now);
  const mid = "2026-12-15"; // a Tuesday, the 11th working day of December 2026
  const midNow = new Date(`${mid}T09:00:00+03:00`);

  before(async () => {
    db = await openTestDatabase();
    schema = await import("../db/schema");
    deck = await import("./finance-deck");
  });
  beforeEach(async () => {
    await resetTestDatabase();
    owner = await signedInAs(["admin"]);
    await db.insert(schema.userPanel).values({ userId: owner.user.id, panel: "finans", level: "duzenler" });
    await db.insert(schema.monthlyGoal).values({ month: today.slice(0, 7), updatedBy: owner.user.id });
  });
  const setGoal = (month: string, values: Partial<typeof schema.monthlyGoal.$inferInsert>) =>
    db.insert(schema.monthlyGoal).values({ month, updatedBy: owner.user.id, ...values }).onConflictDoUpdate({ target: schema.monthlyGoal.month, set: values });
  after(() => db.$client.end());

  async function firm(name: string, taxId: string, email: string | null = `${taxId}@ornek.example`) {
    const [c] = await db.insert(schema.customer).values({ taxId, taxIdType: "VKN", name, email }).returning();
    return c;
  }
  let n = 0;
  async function sale(customerId: string | null, issuedOn: string, net: number, status: "onaylandi" | "taslak" = "onaylandi") {
    const [i] = await db
      .insert(schema.invoice)
      .values({ number: `TST${++n}`, issuedOn, scenario: "EARSIVFATURA", type: "SATIS", status, buyer: { name: "Alıcı", taxId: "1", taxIdType: "VKN", city: "", district: "", email: null }, customerId, netAmount: String(net), totalAmount: String(net * 1.2), uploadedBy: owner.user.id, confirmedAt: new Date(), confirmedBy: owner.user.id })
      .returning();
    return i;
  }
  const expense = (spentOn: string, category: string, net: number, description = "") =>
    db.insert(schema.expense).values({ spentOn, category, description, netAmount: String(net), kdvRate: "20", totalAmount: String(net * 1.2), createdBy: owner.user.id });

  test("deals a tahsilat card for an overdue confirmed sale; Gönder closes it with a note; a firm is reminded once in two weeks", async () => {
    const late = await firm("GEÇ ÖDEYEN SANAYİ LTD. ŞTİ.", "1000000001");
    const overdue = await sale(late.id, addDays(today, -35), 40_000); // 3 Kasım: tracked, 5 days past due
    await sale(late.id, addDays(today, -32), 10_000); // the same firm, second invoice: one card a day per firm
    const fresh = await firm("YENİ ALAN A.Ş.", "1000000002");
    await sale(fresh.id, addDays(today, -3), 50_000); // not due yet
    const noMail = await firm("ADRESSİZ LTD", "1000000003", null);
    await sale(noMail.id, addDays(today, -33), 20_000); // nothing to write to
    await sale(late.id, addDays(today, -34), 5_000, "taslak"); // not confirmed
    const built = await deck.buildFinanceDeck(today, null);
    assert.equal(built.dealt, 1);
    const view = await deck.getFinanceDeck(owner.headers, { now });
    assert.equal(view.open.length, 1);
    const c = view.open[0];
    assert.equal(c.kind, "tahsilat");
    assert.equal(c.name, "GEÇ ÖDEYEN");
    assert.equal(c.refId, overdue.id);
    assert.equal(c.to, "1000000001@ornek.example");
    assert.equal(c.data.amount, 48_000);
    assert.match(c.why, /48 bin TL'lik \(KDV dahil\) TST1 no'lu faturaya ödeme girilmemiş\. Vade 30 gün; 5 gün geçti\./);
    assert.match(c.body!, /^Merhaba GEÇ ÖDEYEN,/);
    assert.deepEqual(
      c.checks.map((k) => [k.ok, k.label]),
      [
        [true, "Vade 30 günü geçti (35 gün)"],
        [true, "Son 14 günde bu firmaya hatırlatma yazılmadı"],
        [false, "Hiç ödeme girilmemiş; önce bankaya bak"],
      ],
    );
    assert.equal(view.overdue.count, 3, "the unwritable one still counts as overdue");
    assert.match(view.headline, /sattın; hedef girilmemiş\.$/);
    assert.match(view.gap, /bekleyen teklif ya da tekrar alım yok/);

    await deck.sendFinanceCard(owner.headers, { id: c.id, subject: "TST1", body: "Merhaba" });
    const notes = await db.select().from(schema.customerNote).where(eq(schema.customerNote.customerId, late.id));
    assert.match(notes[0].body, /^Tahsilat hatırlatması gönderildi/);
    // Tomorrow the same firm's second invoice is not dealt: reminded within two weeks.
    assert.equal((await deck.buildFinanceDeck(addDays(today, 1), null)).dealt, 0);
    await deck.buildFinanceDeck(addDays(today, 15), null);
    const again = (await db.select().from(schema.financeCard).where(eq(schema.financeCard.forDay, addDays(today, 15)))).filter((c) => c.kind === "tahsilat");
    assert.equal(again.length, 1);
    assert.equal(again[0].refId, overdue.id, "the biggest still-open invoice first");
  });

  test("Ödendi enters the payment on the invoice and closes the card; the result is counted; Geri al refuses it", async () => {
    const late = await firm("ÖDEYEN SANAYİ", "1000000004");
    const inv = await sale(late.id, addDays(today, -35), 10_000);
    await deck.buildFinanceDeck(today, null);
    let view = await deck.getFinanceDeck(owner.headers, { now });
    const c = view.open[0];
    await deck.paidFinanceCard(owner.headers, { id: c.id, paidOn: today, amount: "12000", method: "havale", note: "" });
    const payments = await db.select().from(schema.payment).where(eq(schema.payment.invoiceId, inv.id));
    assert.equal(Number(payments[0].amount), 12_000);
    view = await deck.getFinanceDeck(owner.headers, { now });
    assert.deepEqual(view.open, []);
    assert.equal(view.doneToday[0].outcome, "odendi");
    assert.equal(view.results.collected, 12_000);
    assert.deepEqual(view.results.paidNames, [view.doneToday[0].name]);
    assert.equal(view.streak.thisWeekDone, true);
    await assert.rejects(deck.reopenFinanceCard(owner.headers, c.id), /Ödeme girildi/);
    assert.equal((await deck.buildFinanceDeck(addDays(today, 1), null)).dealt, 0, "paid: nothing owed, nothing dealt");
  });

  test("Sonra comes back the next day, Atla stays closed, Geri al reopens a skipped card today", async () => {
    const late = await firm("SONRA SANAYİ", "1000000005");
    await sale(late.id, addDays(today, -35), 10_000);
    await deck.buildFinanceDeck(today, null);
    let view = await deck.getFinanceDeck(owner.headers, { now });
    await deck.laterFinanceCard(owner.headers, view.open[0].id);
    assert.equal((await deck.buildFinanceDeck(today, null)).dealt, 0);
    assert.equal((await deck.buildFinanceDeck(addDays(today, 1), null)).dealt, 1);
    const [tomorrow] = await db.select().from(schema.financeCard).where(eq(schema.financeCard.forDay, addDays(today, 1)));
    await deck.skipFinanceCard(owner.headers, { id: tomorrow.id, reason: "gerek_yok" });
    assert.equal((await deck.buildFinanceDeck(addDays(today, 2), null)).dealt, 0);
    await deck.reopenFinanceCard(owner.headers, tomorrow.id);
    view = await deck.getFinanceDeck(owner.headers, { now: new Date(`${addDays(today, 1)}T10:00:00+03:00`) });
    assert.equal(view.open.length, 1);
    assert.equal(view.open[0].id, tomorrow.id);
  });

  test("in the first days of a month the ay kapanışı card tells last month and proposes a goal; Hedefi kaydet writes it", async () => {
    const day = "2027-01-04";
    const at = new Date(`${day}T09:00:00+03:00`);
    const c1 = await firm("EKİM MÜŞTERİSİ", "1000000006", null);
    await sale(c1.id, "2026-10-10", 1_000_000);
    await sale(c1.id, "2026-11-10", 1_100_000);
    await sale(c1.id, "2026-12-10", 900_000);
    for (const m of ["2026-10", "2026-11", "2026-12"]) {
      await expense(`${m}-05`, "Kira", 300_000, "Çekmeköy imalathane");
      await expense(`${m}-06`, "Maaş", 400_000);
    }
    await setGoal("2026-12", { revenue: "1500000", coverage: "1.5", margin: "30", trafoUnits: 10 });

    assert.equal((await deck.buildFinanceDeck(day, null)).dealt, 1);
    const view = await deck.getFinanceDeck(owner.headers, { now: at });
    const c = view.open[0];
    assert.equal(c.kind, "ay_kapanisi");
    assert.equal(c.refId, "2026-12");
    assert.equal(c.data.sentences![0], "Aralık'ta 900 bin TL sattın; hedef 1,5 milyon TL, %60'ı.");
    assert.equal(c.data.sentences![1], "Önceki aya göre −%18.");
    assert.match(c.data.sentences![2], /^Karşılama 1,3×: 900 bin TL ciro, 700 bin TL gider; hedef 1,5×\./);
    const p = c.data.proposal!;
    assert.deepEqual([p.month, p.revenue, p.coverage, p.margin, p.trafoUnits], ["2027-01", 1_100_000, 1.5, 30, null]);
    assert.ok(c.checks.every((k) => k.ok));
    assert.equal(view.goalByDefault, true);

    await deck.saveGoalFromCard(owner.headers, { id: c.id, revenue: "1.200.000", coverage: "1,4", margin: "32", trafoUnits: "8", growth: "", receivables: "" });
    const [goal] = await db.select().from(schema.monthlyGoal).where(eq(schema.monthlyGoal.month, "2027-01"));
    assert.deepEqual([Number(goal.revenue), Number(goal.coverage), Number(goal.margin), goal.trafoUnits, goal.growth], [1_200_000, 1.4, 32, 8, null]);
    assert.equal((await deck.buildFinanceDeck(addDays(day, 1), null)).dealt, 0, "a month is closed once");
    const after = await deck.getFinanceDeck(owner.headers, { now: new Date(`${addDays(day, 1)}T09:00:00+03:00`) });
    assert.equal(after.goalByDefault, false);
    assert.equal(after.status.goal, 1_200_000);
    await assert.rejects(deck.reopenFinanceCard(owner.headers, c.id), /Hedef kaydedildi/);
  });

  test("a month well under its pace gets one gidişat card a week; a big invoice gets its own card", async () => {
    const c1 = await firm("BÜYÜK MÜŞTERİ A.Ş.", "1000000007");
    await setGoal("2026-12", { revenue: "1000000" });
    await sale(c1.id, "2026-12-02", 100_000);
    assert.equal((await deck.buildFinanceDeck(mid, null)).dealt, 1);
    let view = await deck.getFinanceDeck(owner.headers, { now: midNow });
    assert.equal(view.open[0].kind, "gidisat");
    assert.match(view.open[0].data.sentences![0], /^Aralık'ın 11\. iş günü geçti, hedefin %10'u tamam; bu noktada %48 olmalıydı\./);
    assert.equal((await deck.buildFinanceDeck(addDays(mid, 1), null)).dealt, 0, "once a week");
    assert.equal((await deck.buildFinanceDeck(addDays(mid, 7), null)).dealt, 1, "the next week again while still behind");

    await sale(c1.id, mid, 300_000); // 30 % of the goal, mid
    assert.equal((await deck.buildFinanceDeck(mid, null)).dealt, 1);
    view = await deck.getFinanceDeck(owner.headers, { now: midNow });
    const big = view.open.find((c) => c.kind === "buyuk_fatura")!;
    assert.match(big.why, /BÜYÜK MÜŞTERİ için 300 bin TL \(KDV hariç\) fatura kesildi: hedefin %15'inden büyük\. Aralık hedefi: %10 → %40\./);
    await deck.doneFinanceCard(owner.headers, big.id);
    assert.equal((await deck.buildFinanceDeck(addDays(mid, 1), null)).dealt, 0, "an invoice is news once");
  });

  test("a jump in the rate since the prices were last touched lists the TL prices that fell under cost", async () => {
    const [p] = await db.insert(schema.product).values({ code: "ART-ETD49", name: "ETD49 ferrit nüve", category: "Ferrit nüve", unit: "adet", isTradeGoods: true, isMaterial: true, showOnSite: false }).returning();
    const [q] = await db.insert(schema.product).values({ code: "ART-OK", name: "Rahat ürün", category: "Ferrit nüve", unit: "adet", isTradeGoods: true, isMaterial: true, showOnSite: false }).returning();
    const touched = new Date(`${addDays(mid, -10)}T12:00:00+03:00`);
    await db.insert(schema.productPrice).values([
      { productId: p.id, purchasePrice: "1.2", purchaseCurrency: "USD", salePrice: "50", saleCurrency: "TRY", updatedBy: owner.user.id, updatedAt: touched },
      { productId: q.id, purchasePrice: "1", purchaseCurrency: "USD", salePrice: "90", saleCurrency: "TRY", updatedBy: owner.user.id, updatedAt: touched },
    ]);
    await db.insert(schema.exchangeRate).values({ date: addDays(mid, -10), usd: "42", eur: "48", bulletinOn: addDays(mid, -10) });

    assert.equal((await deck.buildFinanceDeck(mid, { USD: 44, EUR: 48.5, date: mid })).dealt, 1);
    const view = await deck.getFinanceDeck(owner.headers, { now: midNow });
    const c = view.open[0];
    assert.equal(c.kind, "kur");
    assert.equal(c.name, "USD +%4,8");
    assert.deepEqual(c.data.products, [{ code: "ART-ETD49", name: "ETD49 ferrit nüve", salePrice: 50, costNow: 52.8, suggested: 69 }]);
    assert.equal(c.body, "ETD49 ferrit nüve (ART-ETD49): satış 50,00 TL, bugünkü maliyet 52,80 TL → öneri 69,00 TL");
    assert.equal((await deck.buildFinanceDeck(mid, { USD: 42.5, EUR: 48, date: mid })).dealt, 0, "under 3 %: nothing");
    await deck.doneFinanceCard(owner.headers, c.id);
    assert.equal((await deck.buildFinanceDeck(addDays(mid, 1), { USD: 44, EUR: 48.5, date: mid })).dealt, 0, "once a week");
  });

  test("the week in sentences, and the Monday e-mail to admins with the Finans paneli", async () => {
    const monday = "2026-12-07";
    const c1 = await firm("HAFTA MÜŞTERİSİ", "1000000008");
    await sale(c1.id, "2026-12-08", 200_000);
    await sale(c1.id, "2026-12-09", 50_000);
    const old = await sale(c1.id, "2026-10-20", 30_000);
    await db.insert(schema.payment).values({ invoiceId: old.id, paidOn: "2026-12-10", amount: "36000", method: "havale", createdBy: owner.user.id });
    await setGoal("2026-12", { revenue: "1000000" });

    const s = await deck.weeklyFinanceSummary(mid);
    assert.deepEqual([s.from, s.to], [monday, "2026-12-13"]);
    assert.equal(s.sentences[0], "Bu hafta 2 fatura, 250 bin TL kesildi, bunun 200 bin TL'si HAFTA MÜŞTERİSİ; Aralık hedefin %25'ine geldi.");
    assert.equal(s.sentences[1], "36 bin TL tahsilat girildi.");
    assert.match(s.sentences[2], /^Öneri: ay tempoda değil/);

    assert.deepEqual(await deck.queueWeeklyFinanceSummary(new Date("2026-12-15T06:00:00Z")), [], "not a Monday");
    assert.deepEqual(await deck.queueWeeklyFinanceSummary(new Date("2026-12-14T06:00:00Z")), ["finans_haftalik"]);
    assert.deepEqual(await deck.queueWeeklyFinanceSummary(new Date("2026-12-14T07:00:00Z")), [], "once a week");
    const [mail] = await db.select().from(schema.notification).where(eq(schema.notification.kind, "finans_haftalik"));
    assert.deepEqual(mail.recipients, [owner.user.email]);
    assert.match(mail.subject, /^Haftanın finans özeti: 07\.12 – 13\.12$/);
  });
});
