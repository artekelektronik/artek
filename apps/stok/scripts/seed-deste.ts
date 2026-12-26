// Local preview data for the Satış destesi: made-up firms (.example), a few invoices, quotes, requests and leads, so the
// deck has every kind of card. Never for the live database: it refuses any DATABASE_URL that isn't on localhost.
// Usage: DATABASE_URL=postgres://localhost/artek_stok_deste_onizleme pnpm --filter stok exec tsx scripts/seed-deste.ts
import { eq } from "drizzle-orm";
import { db } from "../db";
import { customer, invoice, invoiceLine, lead, lokasyon, product, productPrice, quote, quoteRequest, stock, user, userPanel } from "../db/schema";
import { createUser } from "../lib/users";
import { addDays, istanbulDate, istanbulTimeOn } from "../lib/time";

const demoEmail = "deneme@example.com";
const demoPassword = "deste-onizleme-2026"; // only here, only for the local preview database

async function main() {
  if (!/localhost|127\.0\.0\.1/.test(process.env.DATABASE_URL ?? "")) throw new Error("Yalnızca yerel veritabanı.");
  const today = istanbulDate(new Date());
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

  const [etd49, toroid, trafo400] = await db
    .insert(product)
    .values([
      { code: "ART-ETD49", name: "ETD49 ferrit nüve", category: "Ferrit nüve", isTradeGoods: true, isMaterial: true, unit: "adet", showOnSite: true },
      { code: "ART-T2616", name: "T26x16 toroid", category: "Toroid", isTradeGoods: true, isMaterial: false, unit: "adet", showOnSite: true },
      { code: "ART-TR400", name: "400VA 220/24V trafo", category: "Özel trafo", isTradeGoods: false, isMaterial: true, unit: "adet", showOnSite: false },
    ])
    .onConflictDoNothing()
    .returning();
  if (!etd49) {
    console.log("Veri zaten var; bir şey yapılmadı.");
    await db.$client.end();
    return;
  }
  await db.insert(stock).values([
    { productId: etd49.id, lokasyonId: karakoy.id, physical: "380" },
    { productId: toroid.id, lokasyonId: karakoy.id, physical: "2500" },
  ]);
  await db.insert(productPrice).values([
    { productId: etd49.id, purchasePrice: "1.2", purchaseCurrency: "USD" as const, salePrice: "70", saleCurrency: "TRY" as const, updatedBy: admin.id },
    { productId: toroid.id, purchasePrice: "9", purchaseCurrency: "TRY" as const, salePrice: "18", saleCurrency: "TRY" as const, updatedBy: admin.id },
  ]);

  const firms = await db
    .insert(customer)
    .values([
      { taxId: "9000000001", taxIdType: "VKN", name: "ÖRNEK BİLEŞEN ELEKTRONİK SAN. TİC. LTD. ŞTİ.", city: "İstanbul", email: "satinalma@ornek-bilesen.example", phone: "0212 555 01 01" },
      { taxId: "9000000002", taxIdType: "VKN", name: "ÖRNEK PANO SANAYİ A.Ş.", city: "Kocaeli", phone: "0262 555 02 02" },
      { taxId: "9000000003", taxIdType: "VKN", name: "DENEME TRAFO SANAYİ LTD. ŞTİ.", city: "Bursa", email: "ahmet@deneme-trafo.example", phone: "0224 555 03 03" },
      { taxId: "9000000004", taxIdType: "VKN", name: "NUMUNE OTOMASYON A.Ş.", city: "Ankara", email: "info@numune-otomasyon.example" },
    ])
    .returning();
  const [bilesen, pano, trafo, otomasyon] = firms;

  let n = 1;
  async function sale(c: typeof customer.$inferSelect, issuedOn: string, p: typeof product.$inferSelect, quantity: string, net: string) {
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
        netAmount: net,
        totalAmount: String(Math.round(Number(net) * 1.2 * 100) / 100),
        uploadedBy: admin.id,
        confirmedAt: new Date(),
        confirmedBy: admin.id,
        lokasyonId: karakoy.id,
      })
      .returning();
    await db.insert(invoiceLine).values({ invoiceId: i.id, seq: 1, description: p.name, productName: p.name, productGroup: p.category === "Özel trafo" ? "Özel trafo" : "Ferrit nüve ve toroid", quantity, unit: "adet", unitPrice: String(Number(net) / Number(quantity)), amount: net, productId: p.id });
  }
  // Örnek Bileşen: ETD49 every 45 days, last one 41 days ago → tekrar alım due.
  for (const d of [-176, -131, -86, -41]) await sale(bilesen, addDays(today, d), etd49, "500", "35000");
  // Örnek Pano: a regular that went quiet → geri kazan (call).
  for (const d of [-420, -330, -240, -150]) await sale(pano, addDays(today, d), toroid, "1000", "18000");
  // Deneme Trafo: bought twice; a 400VA quote went out 8 days ago.
  for (const d of [-200, -120]) await sale(trafo, addDays(today, d), trafo400, "20", "12000");
  // Numune Otomasyon bought yesterday, so the others count as lapsed from today.
  await sale(otomasyon, addDays(today, -1), toroid, "200", "3600");

  await db.insert(quote).values({
    title: "400VA 220/24V trafo · 30 adet",
    customer: "Deneme Trafo",
    productId: trafo400.id,
    quantity: "30",
    materials: [{ productId: etd49.id, quantity: "1" }],
    laborMinutes: "40",
    unitPrice: "600",
    createdBy: admin.id,
    sentOn: addDays(today, -8),
    createdAt: istanbulTimeOn(addDays(today, -8), "10:00:00"),
  });
  await db.insert(quoteRequest).values([
    { name: "Deneme Güç Elektronik", contact: "teklif@deneme-guc.example", message: "ETD49 nüve 500 adet lazım, 3 haftaya teslim mümkün mü?", subject: "ETD49 ferrit nüve", productCode: "ART-ETD49", channel: "form", createdAt: istanbulTimeOn(today, "05:10:00") },
    { name: "Örnek Endüstri 04", contact: "ali@ornek-endustri.example", message: "T26 toroid fiyatı", subject: "T26x16 toroid", channel: "form", status: "yanitlandi", statusBy: admin.id, statusAt: istanbulTimeOn(addDays(today, -21), "14:00:00"), createdAt: istanbulTimeOn(addDays(today, -22), "09:00:00") },
  ]);
  await db.insert(lead).values({ name: "Örnek Otomasyon 02", normName: "ornek otomasyon 02", city: "İzmir", sector: "Endüstriyel otomasyon", why: "UPS üretiyor; 1 kVA trafo arıyor.", status: "ulasildi", contact: { phone: "0232 555 04 04" } });

  console.log(`Hazır: ${demoEmail} ile giriş yapın.`);
  await db.$client.end();
}

main().catch(async (error) => {
  console.error(error instanceof Error ? error.message : error);
  await db.$client.end();
  process.exit(1);
});
