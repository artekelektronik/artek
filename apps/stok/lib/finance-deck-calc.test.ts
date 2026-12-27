import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  closingSentences,
  gapSentence,
  goalProposal,
  lineCoverage,
  lineOfExpense,
  monthSentences,
  monthStatus,
  orderFinanceDeck,
  paceSentences,
  priceSuggestions,
  tahsilatChecks,
  tahsilatDraft,
  weekStreak,
  weeklyFinanceSentences,
  workingDays,
} from "./finance-deck-calc";

describe("Finans destesi: ayın durumu", () => {
  test("counts working days and the pace against the goal", () => {
    assert.equal(workingDays("2026-12-01", "2026-12-31"), 23);
    // 27 Dec 2026 is a Sunday: 19 working days passed, 4 left.
    const s = monthStatus({ today: "2026-12-27", revenue: 912_000, goal: 1_500_000, previousRevenue: 1_041_000 });
    assert.deepEqual([s.workingDaysTotal, s.workingDaysPassed, s.workingDaysLeft], [23, 19, 4]);
    assert.equal(s.remaining, 588_000);
    assert.equal(Math.round(s.expectedByToday!), 1_239_130);
    assert.equal(Math.round(s.neededPerDay!), 147_000);
    assert.equal(Math.round(s.projected), 1_104_000);
    const t = monthSentences(s, "2026-12-27");
    assert.equal(t.headline, "Hedefin %61'i tamam: 912 bin TL sattın, 588 bin TL eksik.");
    assert.match(t.detail, /27 Aralık itibarıyla hedefte olmak için 1,2 milyon TL'de olmalıydın\./);
    assert.match(t.detail, /kalan 4 iş gününde günde 147 bin TL gerekir/);
    assert.match(t.detail, /Kasım'ın tamamı 1 milyon TL; onun %88'ine geldin\./);
  });

  test("without a goal it says so instead of a share; a met goal says so", () => {
    const none = monthSentences(monthStatus({ today: "2026-12-10", revenue: 100_000, goal: null, previousRevenue: null }), "2026-12-10");
    assert.match(none.headline, /hedef girilmemiş/);
    const met = monthSentences(monthStatus({ today: "2026-12-30", revenue: 1_600_000, goal: 1_500_000, previousRevenue: null }), "2026-12-30");
    assert.match(met.headline, /^Hedef tuttu/);
  });

  test("the gap sentence adds what waits in the Satış destesi", () => {
    const s = monthStatus({ today: "2026-12-27", revenue: 912_000, goal: 1_500_000, previousRevenue: null });
    assert.equal(
      gapSentence(s, { quotes: { count: 3, amount: 310_000 }, repeats: { count: 2, amount: 90_000 } }),
      "Satış destesinde bekleyen var: 3 teklif takibi 310 bin TL, tekrar alım vakti gelen 2 müşteri 90 bin TL. Bu ay hepsi dönerse hedefin %87'sine çıkarsın. Kartlar orada, buradan bir şey dağıtmam.",
    );
    assert.match(gapSentence(s, { quotes: { count: 0, amount: 0 }, repeats: { count: 0, amount: 0 } }), /bekleyen teklif ya da tekrar alım yok/);
    const steps = paceSentences(s, { quotes: { count: 1, amount: 50_000 }, repeats: { count: 0, amount: 0 } }, { count: 2, amount: 70_000 });
    assert.match(steps[2], /^Adımlar: Satış destesindeki 1 teklifi kapat \(50 bin TL\); vadesi geçen 2 faturayı hatırlat/);
  });
});

describe("Finans destesi: hatlar", () => {
  test("a Gider goes to the line its words name, the rest is shared by sales share", () => {
    assert.equal(lineOfExpense({ category: "Kira", description: "Karaköy dükkan", party: null }), "ticaret");
    assert.equal(lineOfExpense({ category: "Kira", description: "", party: "Çekmeköy Atölye Ltd" }), "uretim");
    assert.equal(lineOfExpense({ category: "Maaş", description: "Aralık", party: null }), "ortak");
    const c = lineCoverage(
      { uretim: 377_000, ticaret: 535_000 },
      [
        { line: "uretim", amount: 264_000 },
        { line: "ticaret", amount: 92_000 },
        { line: "ortak", amount: 342_000 },
      ],
    );
    assert.equal(Math.round(c.ticaret.shared), 200_625);
    assert.equal(Math.round(c.uretim.total), 405_375);
    assert.equal(c.ticaret.coverage!.toFixed(2), "1.83");
    assert.equal(c.uretim.coverage!.toFixed(2), "0.93");
  });
});

describe("Finans destesi: ay kapanışı", () => {
  const months = [
    { month: "2026-10", revenue: 1_279_000, expenses: 950_000, gross: 320_000, costedSales: 1_000_000, trafo: 4 },
    { month: "2026-11", revenue: 1_041_000, expenses: 900_000, gross: 300_000, costedSales: 900_000, trafo: 8 },
    { month: "2026-12", revenue: 1_050_000, expenses: 1_000_000, gross: 350_000, costedSales: 1_000_000, trafo: 11 },
  ];

  test("proposes a goal from the last months and explains it", () => {
    const p = goalProposal("2027-01", months, { revenue: 1_500_000, coverage: 1.5, growth: null, margin: 30, receivables: null, trafoUnits: null });
    assert.equal(p.revenue, 1_250_000, "the tenth over the average, rounded up to 50 bin");
    assert.equal(p.coverage, 1.3);
    assert.equal(p.margin, 33);
    assert.equal(p.trafoUnits, 10);
    assert.match(p.why[0], /^Son 3 ayın \(Ekim, Kasım, Aralık\) ortalaması 1,1 milyon TL ciro, 950 bin TL gider\./);
    assert.match(p.why[p.why.length - 1], /Geçen ayın hedefi 1,5 milyon TL idi/);
    const empty = goalProposal("2027-01", []);
    assert.deepEqual([empty.revenue, empty.coverage, empty.margin, empty.trafoUnits], [1_500_000, 1.5, 30, null]);
  });

  test("tells last month in sentences with one Öneri", () => {
    const s = closingSentences({ ...months[2], goal: { revenue: 1_500_000, coverage: 1.5, growth: null, margin: 30, receivables: null, trafoUnits: 14 }, previousRevenue: 1_041_000, collected: 400_000, owedAtEnd: 214_000, trafoGoal: 14 });
    assert.equal(s[0], "Aralık'ta 1,1 milyon TL sattın; hedef 1,5 milyon TL, %70'i.");
    assert.equal(s[1], "Önceki aya göre +%1.");
    assert.match(s[2], /^Karşılama 1,1×/);
    assert.match(s[3], /^Brüt kâr marjı %35 \(hedef %30\); net -650 bin TL\./);
    assert.match(s[5], /^Özel trafo 11 adet \(hedef 14\)/);
    assert.match(s[6], /^Öneri: hedef tutmadı ama giderler karşılandı/);
  });
});

describe("Finans destesi: tahsilat, kur, seri", () => {
  test("the reminder names the invoice, the amount and the due day", () => {
    const d = tahsilatDraft({ invoiceNumber: "ART2026000000142", issuedOn: "2026-11-18", amount: 48_000, days: 39, firm: "Deneme Trafo", person: "Ahmet Bey" });
    assert.equal(d.subject, "ART2026000000142 no'lu fatura");
    assert.match(d.body, /^Merhaba Ahmet Bey,\n\n18 Kasım tarihli 48.000 TL tutarındaki ART2026000000142 no'lu faturamızın vadesi 18 Aralık'ta doldu/);
    const checks = tahsilatChecks({ days: 39, lastReminderDays: null, openSalesCard: true, anyPaymentSince: "2026-11-01", today: "2026-12-27" });
    assert.deepEqual(
      checks.map((c) => [c.ok, c.label]),
      [
        [true, "Vade 30 günü geçti (39 gün)"],
        [true, "Son 14 günde bu firmaya hatırlatma yazılmadı"],
        [false, "Satış destesinde açık işi var, metni nazik tuttum"],
        [false, "56 gündür ödeme girilmedi; önce bankaya bak"],
      ],
    );
    assert.equal(tahsilatChecks({ days: 31, lastReminderDays: 5, openSalesCard: false, anyPaymentSince: "2026-12-26", today: "2026-12-27" }).filter((c) => !c.ok).length, 1);
  });

  test("lists TL sale prices that fell under cost + 20 % at today's rate", () => {
    const items = priceSuggestions(
      [
        { code: "A", name: "ETD49", purchasePrice: 1.2, purchaseCurrency: "USD", salePrice: 50, saleCurrency: "TRY" },
        { code: "B", name: "Toroid", purchasePrice: 9, purchaseCurrency: "TRY", salePrice: 10, saleCurrency: "TRY" },
        { code: "C", name: "Bobin", purchasePrice: 2, purchaseCurrency: "USD", salePrice: 70, saleCurrency: "USD" },
        { code: "D", name: "Nüve", purchasePrice: 1, purchaseCurrency: "EUR", salePrice: 80, saleCurrency: "TRY" },
      ],
      { USD: 44, EUR: 50 },
    );
    assert.deepEqual(items, [{ code: "A", name: "ETD49", salePrice: 50, costNow: 52.8, suggested: 69 }]);
  });

  test("the run counts whole weeks whose cards were all closed", () => {
    const today = "2026-12-27"; // week of 21 Dec
    const weeks = [
      { week: "2026-12-21", total: 3, open: 0 },
      { week: "2026-12-14", total: 0, open: 0 },
      { week: "2026-12-07", total: 2, open: 0 },
      { week: "2026-11-30", total: 2, open: 1 },
    ];
    assert.deepEqual(weekStreak(weeks, today), { weeks: 2, thisWeekDone: true });
    assert.deepEqual(weekStreak([{ week: "2026-12-21", total: 3, open: 1 }, ...weeks.slice(1)], today), { weeks: 1, thisWeekDone: false });
  });

  test("the week in sentences ends with one Öneri", () => {
    const status = monthStatus({ today: "2026-12-27", revenue: 912_000, goal: 1_500_000, previousRevenue: null });
    const s = weeklyFinanceSentences(
      { invoiced: 318_000, invoices: 4, biggest: { name: "Numune Otomasyon", amount: 212_000 }, collected: 71_000, remindersSent: 2, remindersPaid: 2, overdueLeft: { count: 1, amount: 48_000 }, rateChange: { currency: "USD", pct: 3.8 }, pricesTouched: 0 },
      status,
    );
    assert.equal(s[0], "Bu hafta 4 fatura, 318 bin TL kesildi, bunun 212 bin TL'si Numune Otomasyon; Aralık hedefin %61'ine geldi.");
    assert.equal(s[1], "2 tahsilat hatırlatması gönderildi, 2 tanesi ödendi; 71 bin TL tahsilat girildi. Vadesi geçen 1 fatura kaldı (48 bin TL).");
    assert.equal(s[2], "USD +%3,8; fiyat listesine dokunulmadı.");
    assert.match(s[3], /^Öneri: önce vadesi geçen 48 bin TL tahsilatı hatırlat/);
  });

  test("orders the deck: month first, then money, then prices, then news", () => {
    const d = new Date();
    const cards = orderFinanceDeck([
      { kind: "buyuk_fatura" as const, forDay: "2026-12-27", createdAt: d },
      { kind: "tahsilat" as const, forDay: "2026-12-27", createdAt: d },
      { kind: "ay_kapanisi" as const, forDay: "2026-12-27", createdAt: d },
      { kind: "tahsilat" as const, forDay: "2026-12-26", createdAt: d },
      { kind: "kur" as const, forDay: "2026-12-27", createdAt: d },
    ]);
    assert.deepEqual(
      cards.map((c) => `${c.kind}:${c.forDay}`),
      ["ay_kapanisi:2026-12-27", "tahsilat:2026-12-26", "tahsilat:2026-12-27", "kur:2026-12-27", "buyuk_fatura:2026-12-27"],
    );
  });
});
