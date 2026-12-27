// Local preview data for the Finans destesi: made-up firms (.example), three months of invoices and Giderler, a goal,
// an overdue sale, a big invoice, a product whose TL price fell under its USD cost, so the deck has its cards. Never
// for the live database: it refuses any DATABASE_URL that isn't on localhost.
// Usage: DATABASE_URL=postgres://localhost/artek_stok_finans_onizleme pnpm --filter stok exec tsx scripts/seed-finans.ts
import { eq } from "drizzle-orm";
import { db } from "../db";
import { customer, exchangeRate, expense, invoice, invoiceLine, lokasyon, monthlyGoal, product, productPrice, quote, stock, user, userPanel } from "../db/schema";
import { getRates } from "../lib/exchange-rates";
import { buildDeck } from "../lib/sales-deck";
import { addDays, addMonths, istanbulDate, istanbulTimeOn } from "../lib/time";
import { createUser } from "../lib/users";

const demoEmail = "deneme@example.com";
const demoPassword = "finans-onizleme-2026"; // only here, only for the local preview database

async function main() {
  if (!/localhost|127\.0\.0\.1/.test(process.env.DATABASE_URL ?? "")) throw new Error("Yalnızca yerel veritabanı.");
  const today = istanbulDate(new Date());
  const month = today.slice(0, 7);
  const existing = await db.select().from(user).where(eq(user.email, demoEmail));
  const admin = existing[0] ?? (await createUser({ email: demoEmail, name: "Merve Deneme", password: demoPassword, roles: ["admin"] }));
  if (!existing[0]) {
    await db.insert(userPanel).values([
      { userId: admin.id, panel: "musteri", level: "duzenler" },
      { userId: admin.id, panel: "finans", level: "duzenler" },
    ]);
  }
  await db.update(lokasyon).set({ openedAt: new Date() });
  const [karakoy] = await db.select().from(lokasyon).where(eq(lokasyon.name, "Karaköy Mağaza"));

  const products = await db
    .insert(product)
    .values([
      { code: "ART-ETD49", name: "ETD49 ferrit nüve", category: "Ferrit nüve", isTradeGoods: true, isMaterial: true, unit: "adet", showOnSite: true },
      { code: "ART-T2616", name: "T26x16 toroid", category: "Toroid", isTradeGoods: true, isMaterial: false, unit: "adet", showOnSite: true },
      { code: "ART-CMC10", name: "10 mH ortak mod bobini", category: "EMI filtre", isTradeGoods: true, isMaterial: false, unit: "adet", showOnSite: true },
      { code: "ART-TR400", name: "400VA 220/24V trafo", category: "Özel trafo", isTradeGoods: false, isMaterial: true, unit: "adet", showOnSite: false },
      { code: "ART-TR1K", name: "1 kVA 380/220V trafo", category: "Özel trafo", isTradeGoods: false, isMaterial: true, unit: "adet", showOnSite: false },
    ])
    .onConflictDoNothing()
    .returning();
  if (products.length < 5) {
    console.log("Veri zaten var; bir şey yapılmadı.");
    await db.$client.end();
    return;
  }
  const [etd49, toroid, cmc, tr400, tr1k] = products;
  await db.insert(stock).values([
    { productId: etd49.id, lokasyonId: karakoy.id, physical: "380" },
    { productId: toroid.id, lokasyonId: karakoy.id, physical: "2500" },
    { productId: cmc.id, lokasyonId: karakoy.id, physical: "900" },
  ]);
  // Prices last touched ten days ago; the USD rate kept for that day is 5 % under today's, so the kur card has
  // something to say and the ETD49's TL price sits under its cost + 20 %.
  const touched = addDays(today, -10);
  const live = (await getRates()) ?? { USD: 42, EUR: 49 };
  await db.insert(exchangeRate).values({ date: touched, usd: (live.USD / 1.05).toFixed(4), eur: (live.EUR / 1.02).toFixed(4), bulletinOn: touched }).onConflictDoNothing();
  await db.insert(productPrice).values([
    { productId: etd49.id, purchasePrice: "1.2", purchaseCurrency: "USD", salePrice: String(Math.round(1.2 * live.USD * 1.08)), saleCurrency: "TRY", updatedBy: admin.id, updatedAt: istanbulTimeOn(touched, "11:00:00") },
    { productId: toroid.id, purchasePrice: "9", purchaseCurrency: "TRY", salePrice: "18", saleCurrency: "TRY", updatedBy: admin.id, updatedAt: istanbulTimeOn(touched, "11:00:00") },
    { productId: cmc.id, purchasePrice: "0.9", purchaseCurrency: "EUR", salePrice: String(Math.round(0.9 * live.EUR * 1.1)), saleCurrency: "TRY", updatedBy: admin.id, updatedAt: istanbulTimeOn(touched, "11:00:00") },
  ]);

  const [trafoSan, otomasyon, bilesen, pano, enerji] = await db
    .insert(customer)
    .values([
      { taxId: "9000000003", taxIdType: "VKN", name: "DENEME TRAFO SANAYİ LTD. ŞTİ.", city: "Bursa", email: "ahmet@deneme-trafo.example", phone: "0224 555 03 03" },
      { taxId: "9000000004", taxIdType: "VKN", name: "NUMUNE OTOMASYON A.Ş.", city: "Ankara", email: "info@numune-otomasyon.example" },
      { taxId: "9000000001", taxIdType: "VKN", name: "ÖRNEK BİLEŞEN ELEKTRONİK SAN. TİC. LTD. ŞTİ.", city: "İstanbul", email: "satinalma@ornek-bilesen.example", phone: "0212 555 01 01" },
      { taxId: "9000000002", taxIdType: "VKN", name: "ÖRNEK PANO SANAYİ A.Ş.", city: "Kocaeli", email: "muhasebe@ornek-pano.example", phone: "0262 555 02 02" },
      { taxId: "9000000005", taxIdType: "VKN", name: "DENEME ENERJİ SİSTEMLERİ LTD. ŞTİ.", city: "İzmir", email: "satinalma@deneme-enerji.example" },
    ])
    .returning();

  let n = 1;
  async function sale(c: typeof customer.$inferSelect, issuedOn: string, p: typeof product.$inferSelect, quantity: number, net: number) {
    const [i] = await db
      .insert(invoice)
      .values({
        number: `ART2026${String(n++).padStart(9, "0")}`,
        issuedOn,
        scenario: "EARSIVFATURA",
        type: "SATIS",
        status: "onaylandi",
        buyer: { name: c.name, taxId: c.taxId, taxIdType: "VKN", city: c.city, district: "", email: c.email },
        customerId: c.id,
        netAmount: String(net),
        totalAmount: String(Math.round(net * 1.2 * 100) / 100),
        uploadedBy: admin.id,
        confirmedAt: new Date(),
        confirmedBy: admin.id,
        lokasyonId: p.category === "Özel trafo" ? null : karakoy.id,
      })
      .returning();
    const built = p.category === "Özel trafo";
    await db.insert(invoiceLine).values({
      invoiceId: i.id,
      seq: 1,
      description: p.name,
      productName: p.name,
      productGroup: built ? "Özel trafo" : "Ferrit nüve ve toroid",
      quantity: String(quantity),
      unit: "adet",
      unitPrice: String(net / quantity),
      amount: String(net),
      productId: p.id,
      components: built ? [{ productId: etd49.id, quantity: p === tr1k ? "4" : "2" }] : undefined,
    });
    return i;
  }

  // Three whole months behind us and the running one: Üretim (trafo) and Ticaret (the rest) side by side.
  const m = (back: number, day: number) => `${addMonths(month, -back)}-${String(day).padStart(2, "0")}`;
  for (const [back, scale] of [
    [3, 0.9],
    [2, 1.0],
    [1, 1.1],
  ] as const) {
    await sale(trafoSan, m(back, 4), tr400, 40, Math.round(180_000 * scale));
    await sale(enerji, m(back, 12), tr1k, 15, Math.round(210_000 * scale));
    await sale(bilesen, m(back, 7), etd49, 4000, Math.round(260_000 * scale));
    await sale(pano, m(back, 18), toroid, 12_000, Math.round(216_000 * scale));
    await sale(otomasyon, m(back, 25), cmc, 3000, Math.round(134_000 * scale));
  }
  // This month so far: under its pace, so the gidişat card has reason to appear.
  await sale(bilesen, m(0, 3), etd49, 3000, 195_000);
  await sale(pano, m(0, 9), toroid, 9000, 162_000);
  await sale(enerji, m(0, 16), tr1k, 10, 140_000);
  // 39 days ago, never paid: the tahsilat card. The two before it were paid in full.
  const overdue = await sale(trafoSan, addDays(today, -39), tr400, 10, 40_000);
  // Yesterday: a big invoice, 16 % of the goal.
  await sale(otomasyon, addDays(today, -1), cmc, 5500, 245_000);

  // Payments on everything older than this month except the overdue one, so Bekleyen tahsilat is honest.
  const { payment } = await import("../db/schema");
  const all = await db.select().from(invoice);
  await db.insert(payment).values(
    all
      .filter((i) => i.issuedOn < `${month}-01` && i.id !== overdue.id && i.issuedOn >= "2026-11-01")
      .map((i) => ({ invoiceId: i.id, paidOn: addDays(i.issuedOn, 25), amount: i.totalAmount, method: "havale" as const, createdBy: admin.id })),
  );

  // Giderler: the line's own costs name their place; the rest is shared.
  for (const back of [3, 2, 1, 0]) {
    const spent = (day: number) => m(back, Math.min(day, Number(today.slice(8, 10)) || day));
    if (back === 0 && Number(today.slice(8, 10)) < 5) continue;
    const rows = [
      ["Kira", "Çekmeköy imalathane kirası", "Ev sahibi", 150_000],
      ["Kira", "Karaköy mağaza kirası", "Ev sahibi", 60_000],
      ["Maaş", "Aylık maaşlar", "", 380_000],
      ["SGK", "Aylık SGK primi", "", 95_000],
      ["Banka masrafı", "Kredi faizi", "Banka", 70_000],
      ["Elektrik / su / doğalgaz", "Çekmeköy atölye elektrik", "Enerji şirketi", 28_000],
      ["Muhasebe", "Aylık muhasebe ücreti", "Mali müşavir", 15_000],
    ] as const;
    await db.insert(expense).values(rows.map(([category, description, party, net], i) => ({ spentOn: spent(2 + i), category, description, party: party || null, netAmount: String(net), kdvRate: category === "Maaş" || category === "SGK" ? "0" : "20", totalAmount: String(category === "Maaş" || category === "SGK" ? net : net * 1.2), createdBy: admin.id })));
  }

  await db.insert(monthlyGoal).values([
    { month: addMonths(month, -1), revenue: "1300000", coverage: "1.4", margin: "30", trafoUnits: 50, updatedBy: admin.id },
    { month, revenue: "1500000", coverage: "1.5", margin: "30", trafoUnits: 60, updatedBy: admin.id },
  ]);

  // Two teklifler waiting in the Satış destesi, so "Açığı kapatmak için" has something to count.
  await db.insert(quote).values([
    { title: "400VA 220/24V trafo · 30 adet", customer: "Deneme Trafo", productId: tr400.id, quantity: "30", materials: [{ productId: etd49.id, quantity: "2" }], laborMinutes: "40", unitPrice: "4800", createdBy: admin.id, sentOn: addDays(today, -6), createdAt: istanbulTimeOn(addDays(today, -6), "10:00:00") },
    { title: "1 kVA 380/220V trafo · 12 adet", customer: "Deneme Enerji", productId: tr1k.id, quantity: "12", materials: [{ productId: etd49.id, quantity: "4" }], laborMinutes: "90", unitPrice: "14500", createdBy: admin.id, sentOn: addDays(today, -4), createdAt: istanbulTimeOn(addDays(today, -4), "10:00:00") },
  ]);
  await buildDeck(today);

  console.log(`Hazır: ${demoEmail} ile giriş yapın.`);
  await db.$client.end();
}

main().catch(async (error) => {
  console.error(error instanceof Error ? error.message : error);
  await db.$client.end();
  process.exit(1);
});
