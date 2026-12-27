import assert from "node:assert/strict";
import { after, before, beforeEach, describe, test } from "node:test";
import { eq } from "drizzle-orm";
import { openTestDatabase, resetTestDatabase, signedInAs, skipWithoutDatabase } from "./test-database";
import { addDays, istanbulDate, istanbulTimeOn } from "./time";

describe("Müşteri hafızası", { skip: skipWithoutDatabase }, () => {
  let db: Awaited<ReturnType<typeof openTestDatabase>>;
  let schema: typeof import("../db/schema");
  let memory: typeof import("./customer-memory");
  let owner: Awaited<ReturnType<typeof signedInAs>>;
  const today = istanbulDate(new Date());

  before(async () => {
    db = await openTestDatabase();
    schema = await import("../db/schema");
    memory = await import("./customer-memory");
  });
  beforeEach(async () => {
    await resetTestDatabase();
    owner = await signedInAs(["admin"]);
    await db.insert(schema.userPanel).values([
      { userId: owner.user.id, panel: "musteri", level: "duzenler" },
      { userId: owner.user.id, panel: "finans", level: "gorur" },
    ]);
  });
  after(() => db.$client.end());

  async function firm(name: string, taxId: string, extra: Partial<typeof schema.customer.$inferInsert> = {}) {
    const [c] = await db.insert(schema.customer).values({ taxId, taxIdType: "VKN", name, email: `${taxId}@ornek.example`, phone: "0212 000 00 00", ...extra }).returning();
    return c;
  }
  async function sale(customerId: string, issuedOn: string, productName: string, net = "1000") {
    const [i] = await db
      .insert(schema.invoice)
      .values({ number: `TST${issuedOn.replaceAll("-", "")}${Math.floor(Math.random() * 1000)}`, issuedOn, scenario: "EARSIVFATURA", type: "SATIS", status: "onaylandi", buyer: { name: "x", taxId: "1", taxIdType: "VKN", city: "", district: "", email: null }, customerId, netAmount: net, totalAmount: String(Number(net) * 1.2), uploadedBy: owner.user.id, confirmedAt: new Date(), confirmedBy: owner.user.id })
      .returning();
    await db.insert(schema.invoiceLine).values({ invoiceId: i.id, seq: 1, description: productName, productName, productGroup: "Ferrit nüve ve toroid", quantity: "10", unit: "adet", unitPrice: "100", amount: net });
  }

  test("her firma bir halde; öneri, günün sorusu ve bu ayın geri dönenleri", async () => {
    const regular = await firm("DÜZENLİ PANO A.Ş.", "2000000001", { contactName: "Satın alma", about: "Pano" });
    for (const d of [-90, -60, -30]) await sale(regular.id, addDays(today, d), "Toroid");
    const cool1 = await firm("SOĞUYAN BİR LTD", "2000000002");
    for (const d of [-181, -141, -101, -61]) await sale(cool1.id, addDays(today, d), "ETD49", "5000");
    const cool2 = await firm("SOĞUYAN İKİ LTD", "2000000003");
    for (const d of [-242, -177, -112]) await sale(cool2.id, addDays(today, d), "ETD49");
    const once = await firm("TEK SEFER LTD", "2000000004");
    await sale(once.id, addDays(today, -200), "Toroid");
    const due = await firm("TAKİP GÜNÜ LTD", "2000000005", { nextFollowUpOn: today });
    await sale(due.id, addDays(today, -50), "Toroid");
    await firm("ELLE EKLENEN LTD", "2000000006");
    // Went quiet, bought again this month; first invoice this month.
    const back = await firm("GERİ DÖNEN LTD", "2000000007");
    const inMonth = today.slice(8) >= "02" ? today : addDays(today, 0);
    for (const d of [-250, -220, -190]) await sale(back.id, addDays(inMonth, d), "Toroid");
    await sale(back.id, inMonth, "Toroid");
    await db.insert(schema.customerNote).values({ customerId: cool1.id, userId: owner.user.id, body: "Ocak'ta yeni proje var dediler.", createdAt: istanbulTimeOn(addDays(today, -61)) });

    const m = await memory.getCustomerMemory(owner.headers, { cached: false });
    const halOf = (id: string) => m.rows.find((r) => r.id === id)!.hal;
    assert.equal(halOf(regular.id), "duzenli");
    assert.equal(halOf(cool1.id), "soguyor");
    assert.equal(halOf(cool2.id), "soguyor");
    assert.equal(halOf(once.id), "seyrek");
    assert.equal(halOf(due.id), "aranmali");
    assert.equal(m.counts.almadi, 1);
    assert.equal(m.rows.find((r) => r.id === regular.id)!.known, false); // no talk yet
    assert.match(m.rows.find((r) => r.id === cool1.id)!.story, /4 kez aldı, ETD49; 40 günde bir gelirdi.*61 gündür yok. Toplam 20 bin TL. Son konuşma/);
    assert.deepEqual(m.suggestion?.firms.map((f) => f.id), [cool1.id, cool2.id]);
    assert.equal(m.suggestion?.product, "ETD49");
    assert.equal(m.question?.customerId, cool1.id); // cooling, biggest buyer, "muhatap" open
    assert.equal(m.question?.gap.key, "muhatap");
    assert.deepEqual(m.month.returned.map((r) => r.id), [back.id]);
    assert.equal(m.month.first.length, 0);
    assert.match(m.lede, /^7 firma tanıyoruz;/);
  });

  test("boşluk cevabı alanı doldurur; boş cevap firmayı bir ay dinlendirir; son konuşma not olur", async () => {
    const c = await firm("BOŞLUK LTD", "2000000011");
    await sale(c.id, addDays(today, -10), "Toroid");
    await memory.answerGap(owner.headers, { customerId: c.id, gap: "muhatap", value: "Ali Bey" });
    await memory.answerGap(owner.headers, { customerId: c.id, gap: "konusma", value: "Fiyat sordular." });
    let [row] = await db.select().from(schema.customer).where(eq(schema.customer.id, c.id));
    assert.equal(row.contactName, "Ali Bey");
    assert.equal(row.gapAskedOn, today);
    const notes = await db.select().from(schema.customerNote).where(eq(schema.customerNote.customerId, c.id));
    assert.equal(notes[0].body, "Fiyat sordular.");

    const other = await firm("DİNLENEN LTD", "2000000012");
    await sale(other.id, addDays(today, -10), "Toroid", "9000");
    let m = await memory.getCustomerMemory(owner.headers, { cached: false });
    assert.equal(m.question?.customerId, other.id);
    await memory.answerGap(owner.headers, { customerId: other.id, gap: "uretim", value: "" });
    m = await memory.getCustomerMemory(owner.headers, { cached: false });
    assert.equal(m.question, null); // both firms were asked today; another firm would get tomorrow's question
    [row] = await db.select().from(schema.customer).where(eq(schema.customer.id, other.id));
    assert.equal(row.about, null);
    assert.equal(row.gapAskedOn, today);
  });

  test("Desteye ekle bugünün destesine Geri kazan kartı koyar; açık kartı olan firma tekrar eklenmez", async () => {
    const c = await firm("DESTE LTD", "2000000021");
    for (const d of [-242, -177, -112] as const) await sale(c.id, addDays(today, d), "ETD49");
    assert.equal(await memory.addToDeck(owner.headers, [c.id]), 1);
    const cards = await db.select().from(schema.deckCard).where(eq(schema.deckCard.customerId, c.id));
    assert.equal(cards.length, 1);
    assert.equal(cards[0].kind, "geri_kazan");
    assert.equal(cards[0].status, "bekliyor");
    await assert.rejects(memory.addToDeck(owner.headers, [c.id]), /zaten açık bir kartı var/);
    const m = await memory.getCustomerMemory(owner.headers, { cached: false });
    assert.equal(m.rows.find((r) => r.id === c.id)!.hal, "aranmali");
  });

  test("Cuma sabahı açık boşluklar Müşteri paneli olan yöneticilere e-posta olur; başka gün olmaz", async () => {
    const c = await firm("SORULACAK LTD", "2000000031");
    await sale(c.id, addDays(today, -10), "Toroid");
    const friday = new Date("2026-12-25T06:00:00Z"); // a Friday
    assert.deepEqual(await memory.queueGapQuestions(new Date("2026-12-24T06:00:00Z")), []);
    assert.deepEqual(await memory.queueGapQuestions(friday), ["musteri_bosluk"]);
    assert.deepEqual(await memory.queueGapQuestions(friday), []); // once a week
    const [n] = await db.select().from(schema.notification).where(eq(schema.notification.kind, "musteri_bosluk"));
    assert.deepEqual(n.recipients, [owner.user.email]);
    assert.match(n.body, /SORULACAK: Bu firmada kiminle konuşuluyor\? Bu firma ne üretiyor/);
  });
});
