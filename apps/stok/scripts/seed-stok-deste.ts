// Local preview data for the Stok destesi: made-up products with 90 days of movements, so the deck deals every kind
// of card (alım, Karaköy transferi, ölü stok, radar, ders) and the month's results have something to show.
// Never for the live database: it refuses any DATABASE_URL that isn't on localhost.
// Usage: DATABASE_URL=postgres://localhost/artek_stok_stokdeste_onizleme pnpm --filter stok exec tsx scripts/seed-stok-deste.ts
import { eq } from "drizzle-orm";
import { db } from "../db";
import { lokasyon, product, productPrice, stock, stockDeckCard, stockDocument, stockMovement, user, userPanel } from "../db/schema";
import { addDays, istanbulDate, istanbulTimeOn } from "../lib/time";
import { createUser } from "../lib/users";

const demoEmail = "deneme@example.com";
const demoPassword = "stokdeste-onizleme-2026"; // only here, only for the local preview database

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
  const [cekmekoy] = await db.select().from(lokasyon).where(eq(lokasyon.name, "Çekmeköy İmalathane"));

  const inserted = await db
    .insert(product)
    .values([
      { code: "ART-ETD49", name: "ETD49 ferrit nüve", category: "Ferrit nüve", isTradeGoods: true, isMaterial: true, unit: "adet", showOnSite: true, minLevel: "300", supplier: "Örnek Ferrit GmbH", manufacturerCode: "B66395G0000X187" },
      { code: "ART-RM10", name: "RM10 bobin karkası", category: "Karkas", isTradeGoods: true, isMaterial: false, unit: "adet", showOnSite: true, supplier: "Numune Plastik" },
      { code: "ART-T2616", name: "T26x16 toroid", category: "Toroid", isTradeGoods: true, isMaterial: false, unit: "adet", showOnSite: true },
      { code: "ART-CU05", name: "0,5 mm emaye bakır tel", category: "Bakır tel", isTradeGoods: false, isMaterial: true, unit: "kg", showOnSite: false, supplier: "Deneme Kablo" },
      { code: "ART-EE25", name: "EE25 nüve", category: "Ferrit nüve", isTradeGoods: true, isMaterial: true, unit: "adet", showOnSite: true, supplier: "Örnek Ferrit GmbH" },
      { code: "ART-ETD29", name: "ETD29 nüve", category: "Ferrit nüve", isTradeGoods: true, isMaterial: false, unit: "adet", showOnSite: true },
    ])
    .onConflictDoNothing()
    .returning();
  if (!inserted.length) {
    console.log("Veri zaten var; bir şey yapılmadı.");
    await db.$client.end();
    return;
  }
  const [etd49, rm10, toroid, cu05, ee25, etd29] = inserted;

  // Movements straight into the ledger; piles are set to match at the end.
  let n = 0;
  async function move(p: typeof product.$inferSelect, lokasyonId: string, type: "mal_kabul" | "satis_teslimati" | "uretim_tuketimi" | "acilis", quantity: number, day: string, time = "10:00:00") {
    const kind = type === "mal_kabul" ? "mal_kabul" : type === "acilis" ? "acilis" : "stok_cikisi";
    const [doc] = await db.insert(stockDocument).values({ kind, lokasyonId, userId: admin.id, idempotencyKey: `seed-stok-deste-${n++}`, createdAt: istanbulTimeOn(day, time), supplier: type === "mal_kabul" ? p.supplier : null }).returning();
    await db.insert(stockMovement).values({ documentId: doc.id, productId: p.id, lokasyonId, type, quantity: String(quantity), unit: p.unit, userId: admin.id, createdAt: istanbulTimeOn(day, time), reason: type === "uretim_tuketimi" ? "Trafo işi" : type === "satis_teslimati" ? "Mağaza satışı" : null });
  }
  const piles = new Map<string, number>();
  const add = (p: typeof product.$inferSelect, lokasyonId: string, q: number) => piles.set(`${p.id}:${lokasyonId}`, (piles.get(`${p.id}:${lokasyonId}`) ?? 0) + q);

  // ETD49: opened with 2.340, 1.500 received 104 days ago, 38 a day used in production → 420 left, 11 days: alım card.
  await move(etd49, cekmekoy.id, "acilis", 2340, addDays(today, -200));
  add(etd49, cekmekoy.id, 2340);
  await move(etd49, cekmekoy.id, "mal_kabul", 1500, addDays(today, -104));
  add(etd49, cekmekoy.id, 1500);
  for (let d = 89; d >= 0; d--) {
    if (d % 2 === 0) {
      await move(etd49, cekmekoy.id, "uretim_tuketimi", -76, addDays(today, -d), "11:00:00");
      add(etd49, cekmekoy.id, -76);
    }
  }
  // RM10: the vitrin sells 9 a week and has 4 left; the depo holds 260 → transfer card.
  await move(rm10, karakoy.id, "acilis", 121, addDays(today, -200));
  add(rm10, karakoy.id, 121);
  await move(rm10, cekmekoy.id, "acilis", 260, addDays(today, -200));
  add(rm10, cekmekoy.id, 260);
  for (let d = 88; d >= 1; d -= 7) {
    await move(rm10, karakoy.id, "satis_teslimati", -9, addDays(today, -d), "15:00:00");
    add(rm10, karakoy.id, -9);
  }
  // T26x16: 1.800 standing since a sale 212 days ago → ölü stok card.
  await move(toroid, cekmekoy.id, "acilis", 2000, addDays(today, -400));
  add(toroid, cekmekoy.id, 2000);
  await move(toroid, karakoy.id, "satis_teslimati", -200, addDays(today, -212));
  add(toroid, cekmekoy.id, -200);
  // Bakır tel: 7 kg left at 0,35 kg a day → 20 days, a second alım card.
  await move(cu05, cekmekoy.id, "acilis", 39, addDays(today, -200));
  add(cu05, cekmekoy.id, 39);
  for (let d = 87; d >= 3; d -= 3) {
    await move(cu05, cekmekoy.id, "uretim_tuketimi", -1.1, addDays(today, -d), "09:30:00");
    add(cu05, cekmekoy.id, -1.1);
  }
  // EE25: healthy; an alım card 12 days ago was followed by a receipt 5 days ago → "stoksuzluk önlendi".
  await move(ee25, cekmekoy.id, "acilis", 600, addDays(today, -200));
  add(ee25, cekmekoy.id, 600);
  for (let d = 85; d >= 0; d -= 5) {
    await move(ee25, cekmekoy.id, "uretim_tuketimi", -22, addDays(today, -d), "14:00:00");
    add(ee25, cekmekoy.id, -22);
  }
  await move(ee25, cekmekoy.id, "mal_kabul", 2000, addDays(today, -5));
  add(ee25, cekmekoy.id, 2000);
  // ETD29: a dead-stock card 14 days ago, then 600 sold → "ölü stok eridi".
  await move(etd29, karakoy.id, "acilis", 900, addDays(today, -300));
  add(etd29, karakoy.id, 900);
  await move(etd29, karakoy.id, "satis_teslimati", -600, addDays(today, -6), "16:00:00");
  add(etd29, karakoy.id, -600);

  await db.insert(stock).values([...piles].map(([key, physical]) => ({ productId: key.split(":")[0], lokasyonId: key.split(":")[1], physical: String(Math.round(physical * 1000) / 1000) })));
  await db.insert(productPrice).values([
    { productId: etd49.id, purchasePrice: "0.42", purchaseCurrency: "USD", salePriceA: "0.55", salePrice: "0.62", salePriceC: "0.70", saleCurrency: "USD", updatedBy: admin.id, updatedAt: istanbulTimeOn(addDays(today, -130)) },
    { productId: rm10.id, purchasePrice: "6", purchaseCurrency: "TRY", salePriceA: "9", salePrice: "11", salePriceC: "14", saleCurrency: "TRY", updatedBy: admin.id },
    { productId: toroid.id, purchasePrice: "5", purchaseCurrency: "TRY", salePriceA: "12", salePrice: "15", salePriceC: "18", saleCurrency: "TRY", updatedBy: admin.id },
    { productId: cu05.id, purchasePrice: "14", purchaseCurrency: "USD", salePrice: "20", saleCurrency: "USD", updatedBy: admin.id },
    { productId: ee25.id, purchasePrice: "0.2", purchaseCurrency: "USD", salePriceA: "0.3", salePrice: "0.35", salePriceC: "0.4", saleCurrency: "USD", updatedBy: admin.id },
    { productId: etd29.id, purchasePrice: "0.3", purchaseCurrency: "USD", salePriceA: "0.4", salePrice: "0.45", salePriceC: "0.5", saleCurrency: "USD", updatedBy: admin.id },
  ]);

  // Cards from earlier days, so this month has results and a run; and today's radar finding, made up, with example
  // sources, since the preview runs without an API key.
  const decided = (day: string, kind: "alim" | "olu_stok", p: typeof product.$inferSelect, decision: string, title: string) => ({
    forDay: day,
    kind,
    refKey: p.id,
    productId: p.id,
    title,
    why: "Önizleme verisi.",
    status: "yapildi" as const,
    decision,
    decidedAt: istanbulTimeOn(day, "09:10:00"),
    decidedBy: admin.id,
    createdAt: istanbulTimeOn(day, "06:00:00"),
  });
  await db.insert(stockDeckCard).values([
    decided(addDays(today, -12), "alim", ee25, "liste", "EE25 nüve 9 güne biter, alım listesi hazır"),
    decided(addDays(today, -14), "olu_stok", etd29, "firma_bul", "ETD29 nüve 240 gündür çıkmadı, 900 adet bekliyor"),
    ...[-4, -3, -2, -1].filter((d) => [1, 2, 3, 4, 5].includes(new Date(`${addDays(today, d)}T12:00:00Z`).getUTCDay())).map((d) => decided(addDays(today, d), "alim", ee25, "liste", "Önceki günün kartı")),
    {
      forDay: today,
      kind: "radar" as const,
      refKey: `fiyat:${etd49.id}:${today}`,
      productId: etd49.id,
      title: "ETD49 nüve: Avrupa dağıtıcı fiyatı 30 günde %14 düştü, alımı 6 hafta ertele",
      why: `İki Avrupa dağıtıcısında ETD49 N87 nüve 1.000 adet kademesi 0,49 → 0,42 $ oldu (${addDays(today, -30)} – ${addDays(today, -1)}). Üretici 2027 Ç1 için kapasite artışı duyurdu; fiyat eğilimi aşağı.`,
      lesson: 'Radar her gün tek konuya bakar (dağıtıcı fiyatı); bulgu, bizim stok ve alış rakamlarıyla birlikte okunur. Kaynak yoksa kart düşmez; güven derecesi "orta" bulgunun kaç kaynağa dayandığını söyler.',
      checks: [
        { label: "2 kaynak okundu", ok: true },
        { label: "Yalnızca ürün kodu arandı (ETD49 ferrit nüve); firma ve kişi adı dışarı çıkmadı", ok: true },
      ],
      details: {
        topic: "fiyat" as const,
        finding: "Fiyat kademeleri düştü.",
        meaning: "Son alışımız 0,42 $. Stokta 420 adet, günde 38 çıkıyor: 11 gün yeter. Bu ürünü zaten almak zorundayız; ama 2.000 adedi iki partide (1.000 şimdi, 1.000 Şubat'ta) almak yaklaşık 70 $ kazandırır.",
        suggestion: `Alım listesindeki 2.000 adedi 1.000 + 1.000 olarak böl; ${addDays(today, 42)}'de radar yeniden baksın.`,
        confidence: "orta" as const,
        sources: [
          { title: "Dağıtıcı A · ETD49 N87 ürün sayfası (örnek)", url: "https://example.com/etd49-a" },
          { title: "Üretici duyurusu · 2027 kapasite (örnek)", url: "https://example.com/kapasite" },
        ],
        remindOn: addDays(today, 42),
      },
      minutes: 2,
      createdAt: istanbulTimeOn(today, "06:00:00"),
    },
  ]);

  console.log(`Hazır: ${demoEmail} ile giriş yapın.`);
  await db.$client.end();
}

main().catch(async (error) => {
  console.error(error instanceof Error ? error.message : error);
  await db.$client.end();
  process.exit(1);
});
