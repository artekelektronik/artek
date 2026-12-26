import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { draftText, fillDraft, ofThem, orderDeck, repeatDue, requestedQuantity, runChecks, streak, weeklySentences, type WeekStats } from "./sales-deck-calc";

describe("deste sırası", () => {
  test("bizde bekleyenler önce, sonra fırsatlar; aynı türde eskisi önce", () => {
    const at = (iso: string) => new Date(`${iso}T08:00:00+03:00`);
    const cards = [
      { id: "aday", kind: "aday" as const, forDay: "2026-12-20", createdAt: at("2026-12-20") },
      { id: "tekrar", kind: "tekrar_alim" as const, forDay: "2026-12-26", createdAt: at("2026-12-26") },
      { id: "teklif-yeni", kind: "teklif" as const, forDay: "2026-12-26", createdAt: at("2026-12-26") },
      { id: "talep", kind: "talep" as const, forDay: "2026-12-26", createdAt: at("2026-12-26") },
      { id: "teklif-eski", kind: "teklif" as const, forDay: "2026-12-24", createdAt: at("2026-12-24") },
      { id: "geri", kind: "geri_kazan" as const, forDay: "2026-12-26", createdAt: at("2026-12-26") },
      { id: "sessiz", kind: "sessiz" as const, forDay: "2026-12-26", createdAt: at("2026-12-26") },
    ];
    assert.deepEqual(
      orderDeck(cards).map((c) => c.id),
      ["talep", "teklif-eski", "teklif-yeni", "tekrar", "geri", "sessiz", "aday"],
    );
  });
});

describe("tekrar alım hesabı", () => {
  const line = (customerId: string, productName: string, issuedOn: string, quantity = 100) => ({ customerId, productName, issuedOn, quantity });

  test("üç siparişten ortalama aralık; aralığın %90'ına gelen müşteri düşer", () => {
    // 45-day rhythm: 1 Sep, 16 Oct, 30 Nov → due from day 41 after 30 Nov (10 Jan); 41 days later is 10 Jan.
    const lines = [line("c1", "ETD49", "2026-09-01", 500), line("c1", "ETD49", "2026-10-16", 500), line("c1", "ETD49", "2026-11-30", 400)];
    assert.deepEqual(repeatDue(lines, "2027-01-09"), []); // day 40: not yet
    const [due] = repeatDue(lines, "2027-01-10");
    assert.equal(due.customerId, "c1");
    assert.equal(due.productName, "ETD49");
    assert.equal(due.avgDays, 45);
    assert.equal(due.sinceDays, 41);
    assert.equal(due.orders, 3);
    assert.equal(due.usualQuantity, 500); // the middle order
  });

  test("iki sipariş yetmez; bir buçuk aralığı geçen geri kazan işidir; aynı gün teslimatlar tek sipariştir", () => {
    const two = [line("c2", "T-1", "2026-10-01"), line("c2", "T-1", "2026-11-01")];
    assert.deepEqual(repeatDue(two, "2026-11-28"), []);
    const lapsed = [line("c3", "T-1", "2026-03-01"), line("c3", "T-1", "2026-04-01"), line("c3", "T-1", "2026-05-01")];
    assert.deepEqual(repeatDue(lapsed, "2026-12-26"), []);
    const sameDay = [line("c4", "T-1", "2026-10-01"), line("c4", "T-1", "2026-10-01"), line("c4", "T-1", "2026-11-01")];
    assert.deepEqual(repeatDue(sameDay, "2026-11-30"), []);
  });

  test("müşteri başına tek satır: en çok sipariş edilen ürün", () => {
    const lines = [
      line("c5", "A", "2026-06-01"), line("c5", "A", "2026-07-01"), line("c5", "A", "2026-08-01"), line("c5", "A", "2026-09-01"),
      line("c5", "B", "2026-06-01"), line("c5", "B", "2026-07-16"), line("c5", "B", "2026-09-01"),
    ];
    const due = repeatDue(lines, "2026-09-29"); // A: 30-day rhythm, 28 days since; B: 46-day, 28 days since (not due)
    assert.equal(due.length, 1);
    assert.equal(due[0].productName, "A");
  });
});

describe("kontroller", () => {
  test("her kontrol ne baktığını söyler; uyarılar sarı", () => {
    const checks = runChecks({
      price: { unitPrice: 600, unitCost: 450, missing: 0 },
      restricted: null,
      lastContactDays: null,
      stock: { productCode: "ETD49", needed: 500, available: 380 },
      overdue: { count: 1, amount: 4000 },
    });
    assert.deepEqual(
      checks.map((c) => [c.ok, c.label]),
      [
        [true, "Fiyat maliyetin üstünde (600 TL, maliyet 450 TL)"],
        [true, "Rakip ya da kısıtlı firma değil"],
        [true, "Son 14 günde yazılmadı"],
        [false, "Stok yetmiyor: ETD49 380/500, metne yazdım"],
        [false, "Vadesi geçmiş 4 bin TL alacak var (1 fatura), metne eklemedim"],
      ],
    );
  });

  test("maliyet altı fiyat, rakip firma, yeni yazılmış ve tutarsız alacak uyarı verir", () => {
    const checks = runChecks({ price: { unitPrice: 400, unitCost: 450, missing: 1 }, restricted: "Daha önce 'Rakip firma' diye kapatılmış", lastContactDays: 3, overdue: { count: 2, amount: null } });
    assert.deepEqual(
      checks.map((c) => [c.ok, c.label]),
      [
        [false, "Fiyat maliyetin altında: 400 TL, maliyet 450 TL"],
        [false, "Daha önce 'Rakip firma' diye kapatılmış"],
        [false, "3 gün önce yazılmış ya da aranmış"],
        [false, "Vadesi geçmiş alacak var (2 fatura), metne eklemedim"],
      ],
    );
    assert.equal(runChecks({ restricted: null, lastContactDays: 14 }).length, 2);
    assert.equal(runChecks({ price: { unitPrice: null, unitCost: 10, missing: 0 }, restricted: null, lastContactDays: null })[0].ok, false);
  });

  test("talepten adet okunur", () => {
    assert.equal(requestedQuantity("ETD49 nüve 500 adet lazım, acil"), 500);
    assert.equal(requestedQuantity("1.200 adet toroid"), 1200);
    assert.equal(requestedQuantity("fiyat alabilir miyim"), null);
  });
});

describe("hazır metinler", () => {
  test("e-posta şablonu firma ve kişiyi yer tutucuyla taşır; dolgu adları koyar", () => {
    const d = draftText("teklif", "yazi", { product: "400VA trafo", quantity: 30, dateText: "18 Aralık", amountText: "18 bin TL" });
    assert.equal(d.subject, "30 adet 400VA trafo teklifiniz");
    assert.match(d.body, /^Merhaba \{\{KISI\}\},/);
    assert.match(d.body, /18 Aralık'ta ilettiğimiz 30 adet 400VA trafo teklifimiz \(18 bin TL\) hâlâ geçerli/);
    assert.doesNotMatch(d.body, /Deneme/);
    const filled = fillDraft(d.body, { firm: "Deneme Trafo", person: null });
    assert.match(filled, /^Merhaba Deneme Trafo,/);
    assert.match(fillDraft(d.body, { firm: "Deneme Trafo", person: "Ahmet Bey" }), /^Merhaba Ahmet Bey,/);
  });

  test("telefon kartı konuşma notu verir", () => {
    const d = draftText("geri_kazan", "telefon", { orders: 2, days: 120 });
    assert.match(d.body, /• 2 kez bizden aldılar, 120 gündür yok\./);
    assert.equal(fillDraft(d.subject, { firm: "Örnek Pano" }), "Geri kazan: Örnek Pano");
  });

  test("stok yetmeyince talep cevabı bunu söyler", () => {
    const d = draftText("talep", "yazi", { product: "ETD49", excerpt: "500 adet ETD49", stockShort: { available: 380, needed: 500 } });
    assert.match(d.body, /380 adedi stoğumuzda hazır; kalan 120 adedi/);
  });
});

describe("seri", () => {
  test("iş günleri geriye sayılır, hafta sonu ve kartsız gün seriyi bozmaz, açık kart bozar", () => {
    // 2026-12-26 is a Saturday; 25 Fri, 24 Thu, 23 Wed, 22 Tue, 21 Mon, 18 Fri.
    const days = [
      { day: "2026-12-25", total: 5, open: 0 },
      { day: "2026-12-24", total: 4, open: 0 },
      { day: "2026-12-22", total: 3, open: 0 }, // 23rd had no cards
      { day: "2026-12-21", total: 6, open: 1 },
      { day: "2026-12-18", total: 2, open: 0 },
    ];
    assert.deepEqual(streak(days, "2026-12-26"), { days: 3, todayDone: false });
    assert.deepEqual(streak([...days, { day: "2026-12-28", total: 7, open: 0 }], "2026-12-28"), { days: 4, todayDone: true });
    assert.deepEqual(streak([{ day: "2026-12-28", total: 7, open: 2 }, ...days], "2026-12-28"), { days: 3, todayDone: false });
  });
});

describe("haftanın özeti", () => {
  const week = (w: Partial<WeekStats>): WeekStats => ({ requests: 0, requestsSameDay: 0, quotes: 0, quotesSameDay: 0, calls: 0, callOrders: 0, emails: 0, ...w });

  test("cümlelerle: kaç talep, kaçı aynı gün; teklif; arama; değişim; tek öneri", () => {
    const s = weeklySentences(week({ requests: 5, requestsSameDay: 3, quotes: 2, quotesSameDay: 2, calls: 4, callOrders: 1, emails: 6 }), week({ requests: 3, quotes: 2, calls: 0 }));
    assert.deepEqual(s, [
      "Geçen hafta 5 talep geldi; 3'ü aynı gün cevaplandı (%60).",
      "2 teklif istendi; 2'si aynı gün gitti (%100).",
      "4 müşteri arandı; 1'i sipariş verdi.",
      "6 e-posta desteden gönderildi.",
      "Önceki haftaya göre: talep 3 → 5, teklif aynı (2), arama 0 → 4.",
      "Öneri: 2 talep ertesi güne kaldı; gelen talebe aynı gün tek satır da olsa cevap yaz.",
    ]);
  });

  test("boş hafta ve iyi tempo", () => {
    assert.deepEqual(weeklySentences(week({}), week({})), [
      "Geçen hafta yeni talep gelmedi.",
      "Yeni teklif istenmedi.",
      "Kimse aranmadı.",
      "Önceki haftaya göre: talep aynı (0), teklif aynı (0), arama aynı (0).",
      "Öneri: bu hafta en az üç eski müşteriyi ara; deste her sabah hazır eder.",
    ]);
    const good = weeklySentences(week({ requests: 2, requestsSameDay: 2, quotes: 1, quotesSameDay: 1, calls: 3 }), week({}));
    assert.equal(good.at(-1), "Öneri: tempo iyi; aynı kuralı koru, gelen talebe ve teklife aynı gün cevap.");
  });
});

test("ofThem puts the Turkish possessive suffix on a count", () => {
  assert.deepEqual([0, 1, 2, 3, 4, 10, 20].map(ofThem), ["0'ı", "1'i", "2'si", "3'ü", "4'ü", "10'u", "20'si"]);
});
