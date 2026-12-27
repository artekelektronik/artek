// Local preview data for Müşteriler as a memory: made-up firms (.example) in every state, with a few notes and gaps.
// Never for the live database: it refuses any DATABASE_URL that isn't on localhost.
// Usage: DATABASE_URL=postgres://localhost/artek_stok_hafiza_onizleme pnpm --filter stok exec tsx scripts/seed-hafiza.ts
import { eq } from "drizzle-orm";
import { db } from "../db";
import { customer, customerNote, invoice, invoiceLine, lokasyon, product, user, userPanel } from "../db/schema";
import { createUser } from "../lib/users";
import { addDays, istanbulDate, istanbulTimeOn } from "../lib/time";

const demoEmail = "deneme@example.com";
const demoPassword = "hafiza-onizleme-2026"; // only here, only for the local preview database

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

  const firm = (n: number, name: string, city: string, extra: Partial<typeof customer.$inferInsert> = {}) => ({
    taxId: `91000000${String(n).padStart(2, "0")}`,
    taxIdType: "VKN",
    name,
    city,
    email: `satinalma@firma${n}.example`,
    phone: `0212 555 ${String(n).padStart(2, "0")} ${String(n).padStart(2, "0")}`,
    ...extra,
  });
  const [pano, enerji, makina, guc, otomasyon, elektronik, bilesen, enerji2, elektrik, endustri, numune, aday] = await db
    .insert(customer)
    .values([
      firm(1, "ÖRNEK PANO SANAYİ A.Ş.", "İstanbul", { contactName: "Satın alma, Ayşe Hanım", about: "Elektrik panosu üretiyor; toroidi filtre devresinde kullanıyor" }),
      firm(2, "DENEME ENERJİ SİSTEMLERİ LTD. ŞTİ.", "Kocaeli", { contactName: "Üretim müdürü" }),
      firm(3, "NUMUNE MAKİNA SAN. TİC. A.Ş.", "İzmir", { contactName: "Teknik ofis", about: "Kaynak makinesi üretiyor" }),
      firm(4, "DENEME GÜÇ SİSTEMLERİ LTD. ŞTİ.", "İstanbul", { contactName: "Ahmet Bey" }),
      firm(5, "ÖRNEK OTOMASYON A.Ş.", "Bursa"),
      firm(6, "NUMUNE ELEKTRONİK SAN. LTD. ŞTİ.", "Ankara", { contactName: "Satın alma", about: "UPS üretiyor" }),
      firm(7, "ÖRNEK BİLEŞEN ELEKTRONİK LTD. ŞTİ.", "İstanbul", { about: "SMPS üretiyor" }),
      firm(8, "ÖRNEK ENERJİ A.Ş.", "Manisa"),
      firm(9, "NUMUNE ELEKTRİK LTD. ŞTİ.", "İstanbul", { contactName: "Dükkândan, Mehmet Bey" }),
      firm(10, "ÖRNEK ENDÜSTRİ 04 A.Ş.", "Ankara", { contactName: "Satın alma", nextFollowUpOn: today, status: "arandi" }),
      firm(11, "NUMUNE GÜÇ ELEKTRONİK LTD. ŞTİ.", "İzmir", { about: "Site formundan geldi, ETD49 soruyor" }),
      firm(12, "ÖRNEK OTOMASYON 02 A.Ş.", "İzmir", { about: "Aday; UPS üretiyor" }),
    ])
    .returning();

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
  const note = (c: typeof customer.$inferSelect, daysAgo: number, body: string) => db.insert(customerNote).values({ customerId: c.id, userId: admin.id, body, createdAt: istanbulTimeOn(addDays(today, -daysAgo), "11:00:00") });

  // Düzenli: Örnek Pano every 30 days; it went quiet in autumn and came back this month (geri döndü).
  for (const d of [-250, -220, -190, -160, -13]) await sale(pano, addDays(today, d), toroid, "1000", "18000");
  await note(pano, 13, "Yeni pano serisi için toroid aldılar; Ocak'ta ikinci parti gelecek.");
  // Düzenli: Deneme Enerji every 2 months, 48 days ago.
  for (const d of [-228, -168, -108, -48]) await sale(enerji, addDays(today, d), trafo400, "20", "60000");
  // Düzenli: Numune Makina yearly, last in summer; 200 days is normal for them.
  for (const d of [-930, -565, -200]) await sale(makina, addDays(today, d), etd49, "2000", "150000");
  // Soğuyor ×3, all ETD49, so the suggestion appears.
  for (const d of [-181, -141, -101, -61]) await sale(guc, addDays(today, d), etd49, "500", "46000");
  await note(guc, 61, "Yeni UPS projesi başlıyor, Ocak'ta tekrar konuşalım dediler.");
  for (const d of [-242, -177, -112]) await sale(otomasyon, addDays(today, d), etd49, "300", "24000");
  for (const d of [-320, -220, -120]) await sale(elektronik, addDays(today, d), etd49, "800", "70000");
  await note(elektronik, 79, "Teklif gitti, cevap gelmedi.");
  // Soğuyor, different product.
  for (const d of [-230, -185, -140, -95]) await sale(bilesen, addDays(today, d), toroid, "600", "11000");
  // Bir-iki kez aldı.
  await sale(enerji2, addDays(today, -210), toroid, "500", "24000");
  await sale(elektrik, addDays(today, -21), etd49, "40", "4000");
  // Tekrar aranmalı: follow-up due today.
  for (const d of [-300, -200, -100]) await sale(endustri, addDays(today, d), toroid, "300", "9000");
  await note(endustri, 40, "Ocak'ta tekrar ara dediler.");
  // Henüz almadı: Numune Güç gets its first invoice this month (ilk sipariş); Örnek Otomasyon 02 has none.
  await sale(numune, addDays(today, -9), etd49, "500", "46000");
  void aday;

  console.log(`Hazır: ${demoEmail} ile giriş yapın.`);
  await db.$client.end();
}

main().catch(async (error) => {
  console.error(error instanceof Error ? error.message : error);
  await db.$client.end();
  process.exit(1);
});
