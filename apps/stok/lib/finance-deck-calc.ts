// Finans destesi: the pure rules behind Finans · Genel bakış. No database import, so client forms and tests can load it.
// The screen answers one question, "ay sonunda hedefe ulaşır mıyız, ne kadar eksik, ne yapmalı", and deals only money
// cards (tahsilat, kur, büyük fatura, ayın gidişatı, ay kapanışı); selling stays in the Satış destesi.

import type { DeckCheck, GoalProposal } from "../db/schema";
import { amountShort, monthLabel, tlShort } from "./finance-calc";
import { defaultGoal, type Goal } from "./goals-calc";
import { daysBetween, isWorkingDay, ofThem, overdueAfterDays } from "./sales-deck-calc";
import { addDays, addMonths, weekStart } from "./time";

export const financeKinds = ["ay_kapanisi", "gidisat", "tahsilat", "kur", "buyuk_fatura"] as const;
export type FinanceKind = (typeof financeKinds)[number];
export type FinanceStatus = "bekliyor" | "gonderildi" | "yapildi" | "sonra" | "atlandi";

export const financeKindLabels: Record<FinanceKind, string> = {
  ay_kapanisi: "Ay kapanışı",
  gidisat: "Ayın gidişatı",
  tahsilat: "Vadesi geçen tahsilat",
  kur: "Kur zıpladı",
  buyuk_fatura: "Büyük fatura",
};
export const financeKindTitles: Record<FinanceKind, string> = {
  ay_kapanisi: "Geçen ay bitti, yeni ayın hedefini koy",
  gidisat: "Ay hedeften sapıyor",
  tahsilat: "Tahsilatı hatırlat",
  kur: "Fiyat listesine bak",
  buyuk_fatura: "Büyük fatura kesildi",
};
// Rough minutes a card takes; the header adds them up.
export const financeMinutes: Record<FinanceKind, number> = { ay_kapanisi: 3, gidisat: 1, tahsilat: 2, kur: 2, buyuk_fatura: 1 };

export const financeDeckLimit = 4; // cards a day, at most
export const remindAgainDays = 14; // one tahsilat reminder per firm within this
export const closingWindowDays = 7; // the ay kapanışı card is dealt within the first days of a month
export const paceWarnShare = 0.7; // gidişat card when the month runs under this share of its pace
export const paceWarnFromDay = 10; // ... and the month is this old
export const rateJumpPct = 3; // kur card when USD or EUR moved this much since the prices were last touched
export const minMarginPct = 20; // a TL sale price under cost + this is listed on the kur card
export const bigInvoiceShare = 0.15; // an invoice worth this share of the Ciro goal gets a card
export const skipReasons = { zaten_yapildi: "Zaten yapıldı", gerek_yok: "Gerek yok", yanlis: "Yanlış" } as const;
export type FinanceSkipReason = keyof typeof skipReasons;
export { overdueAfterDays };

const rank: Record<FinanceKind, number> = { ay_kapanisi: 0, gidisat: 1, tahsilat: 2, kur: 3, buyuk_fatura: 4 };

// Fixed order: the month first, then money owed to us, then prices, then good news. Within a kind, the oldest first.
export function orderFinanceDeck<T extends { kind: FinanceKind; forDay: string; createdAt: Date }>(cards: T[]): T[] {
  return [...cards].sort((a, b) => rank[a.kind] - rank[b.kind] || a.forDay.localeCompare(b.forDay) || a.createdAt.getTime() - b.createdAt.getTime());
}

const num = (v: number) => new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 0 }).format(v);
const one = (v: number) => new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 1 }).format(v);
export const times = (v: number | null) => (v === null ? "—" : `${one(v)}×`);
export const dayText = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("tr-TR", { day: "numeric", month: "long" });
export const monthEnd = (month: string) => addDays(`${addMonths(month, 1)}-01`, -1);
// "Aralık" alone, from "Aralık 2026".
export const monthName = (month: string) => monthLabel(month).split(" ")[0];
// "61'ine", "60'ına", "7'sine": the possessive and the dative a number takes, by vowel harmony.
export const toThe = (n: number) => `${ofThem(n)}${/[ıu]$/.test(ofThem(n)) ? "na" : "ne"}`;

// Working days from `from` to `to`, both inclusive (Monday to Friday; holidays are not known).
export function workingDays(from: string, to: string) {
  let n = 0;
  for (let d = from; d <= to; d = addDays(d, 1)) if (isWorkingDay(d)) n++;
  return n;
}

export type MonthStatus = {
  month: string;
  revenue: number;
  goal: number | null;
  pct: number | null; // revenue ÷ goal
  remaining: number; // to the goal, never negative
  workingDaysTotal: number;
  workingDaysPassed: number; // through today
  workingDaysLeft: number;
  expectedByToday: number | null; // the goal spread evenly over working days
  pace: number | null; // revenue ÷ expectedByToday
  avgPerDay: number;
  projected: number; // at this pace
  neededPerDay: number | null; // over the days left, to reach the goal
  previousRevenue: number | null;
};

// Where the running month stands against its Ciro goal, counted in working days.
export function monthStatus({ today, revenue, goal, previousRevenue }: { today: string; revenue: number; goal: number | null; previousRevenue: number | null }): MonthStatus {
  const month = today.slice(0, 7);
  const first = `${month}-01`;
  const last = monthEnd(month);
  const workingDaysTotal = workingDays(first, last);
  const workingDaysPassed = Math.max(1, workingDays(first, today));
  const workingDaysLeft = workingDays(addDays(today, 1), last);
  const expectedByToday = goal ? (goal * workingDaysPassed) / workingDaysTotal : null;
  const avgPerDay = revenue / workingDaysPassed;
  const remaining = goal ? Math.max(0, goal - revenue) : 0;
  return {
    month,
    revenue,
    goal,
    pct: goal ? revenue / goal : null,
    remaining,
    workingDaysTotal,
    workingDaysPassed,
    workingDaysLeft,
    expectedByToday,
    pace: expectedByToday ? revenue / expectedByToday : null,
    avgPerDay,
    projected: avgPerDay * workingDaysTotal,
    neededPerDay: goal && workingDaysLeft ? remaining / workingDaysLeft : null,
    previousRevenue,
  };
}

// The hero line and the paragraph under it.
export function monthSentences(s: MonthStatus, today: string) {
  const name = monthName(s.month);
  if (!s.goal) {
    return {
      headline: `${name}'ta şimdiye kadar ${tlShort(s.revenue)} sattın; hedef girilmemiş.`,
      detail: `Hedef olmadan "ne kadar eksik" söylenemez. Hedefler'den bu aya bir ciro yaz; ay başında ben de öneririm.`,
    };
  }
  const pct = Math.round((s.pct ?? 0) * 100);
  const headline =
    s.remaining === 0
      ? `Hedef tuttu: ${tlShort(s.revenue)} sattın, hedef ${tlShort(s.goal)}.`
      : `Hedefin %${ofThem(pct)} tamam: ${tlShort(s.revenue)} sattın, ${tlShort(s.remaining)} eksik.`;
  const parts: string[] = [];
  if (s.workingDaysLeft === 0) parts.push(`${name}'ın son iş günü geçti.`);
  else if (s.expectedByToday !== null) {
    parts.push(`${dayText(today)} itibarıyla hedefte olmak için ${tlShort(s.expectedByToday)}'de olmalıydın.`);
    parts.push(`Bu tempoyla ay ${tlShort(s.projected)}'de biter; kalan ${s.workingDaysLeft} iş gününde günde ${tlShort(s.neededPerDay ?? 0)} gerekir, bu ay günlük ortalaman ${tlShort(s.avgPerDay)}.`);
  }
  if (s.previousRevenue) {
    const share = Math.round((s.revenue / s.previousRevenue) * 100);
    const prev = monthName(addMonths(s.month, -1));
    parts.push(share >= 100 ? `${prev}'ın tamamını (${tlShort(s.previousRevenue)}) şimdiden geçtin.` : `${prev}'ın tamamı ${tlShort(s.previousRevenue)}; onun %${share}'ine geldin.`);
  }
  return { headline, detail: parts.join(" ") };
}

// What waits in the Satış destesi that could close the gap: open teklif and tekrar alım cards with a rough amount.
export type SalesWaiting = { quotes: { count: number; amount: number }; repeats: { count: number; amount: number } };

export function gapSentence(s: MonthStatus, w: SalesWaiting) {
  const total = w.quotes.amount + w.repeats.amount;
  const pieces = [w.quotes.count ? `${w.quotes.count} teklif takibi ${tlShort(w.quotes.amount)}` : "", w.repeats.count ? `tekrar alım vakti gelen ${w.repeats.count} müşteri ${tlShort(w.repeats.amount)}` : ""].filter(Boolean);
  if (!pieces.length) return "Satış destesinde bekleyen teklif ya da tekrar alım yok; açığı yeni talep ve teklif kapatır.";
  const head = `Satış destesinde bekleyen var: ${pieces.join(", ")}.`;
  if (!s.goal) return `${head} Kartlar orada, buradan bir şey dağıtmam.`;
  const ifAll = Math.round(((s.revenue + total) / s.goal) * 100);
  const tail = s.revenue + total >= s.goal ? "Hepsi dönerse hedef tutar." : `Bu ay hepsi dönerse hedefin %${toThe(ifAll)} çıkarsın.`;
  return `${head} ${tail} Kartlar orada, buradan bir şey dağıtmam.`;
}

// ---- Hatlar: does each line pay for itself? ----

export type Line = "uretim" | "ticaret";
export type ExpenseLine = Line | "ortak";

// A Gider goes to the line its words name; the rest (maaş, faiz, muhasebe …) is shared by sales share.
export function lineOfExpense(e: { category: string; description: string; party: string | null }): ExpenseLine {
  const text = `${e.category} ${e.description} ${e.party ?? ""}`.toLocaleLowerCase("tr");
  if (/karaköy|karakoy|mağaza|magaza|dükkan|dukkan/.test(text)) return "ticaret";
  if (/çekmeköy|cekmekoy|imalathane|atölye|atolye|üretim|uretim|işçilik|iscilik/.test(text)) return "uretim";
  return "ortak";
}

export type LineCoverage = { sales: number; own: number; shared: number; total: number; coverage: number | null };

export function lineCoverage(sales: Record<Line, number>, expenses: { line: ExpenseLine; amount: number }[]): Record<Line, LineCoverage> & { shared: number } {
  const own = { uretim: 0, ticaret: 0 };
  let shared = 0;
  for (const e of expenses) {
    if (e.line === "ortak") shared += e.amount;
    else own[e.line] += e.amount;
  }
  const whole = sales.uretim + sales.ticaret;
  const share = (l: Line) => (whole ? sales[l] / whole : 0.5);
  const line = (l: Line): LineCoverage => {
    const total = own[l] + shared * share(l);
    return { sales: sales[l], own: own[l], shared: shared * share(l), total, coverage: total ? sales[l] / total : null };
  };
  return { uretim: line("uretim"), ticaret: line("ticaret"), shared };
}

export const lineLabels: Record<Line, { name: string; what: string; home: string }> = {
  ticaret: { name: "Ticaret", what: "ferrit, EMI, Karaköy", home: "Karaköy" },
  uretim: { name: "Üretim", what: "trafo, bobin", home: "Çekmeköy" },
};

// "535 bin satış · gideri 293 bin (Karaköy 92 + ortak 201) · kendini taşıyor"
export function coverageNote(l: Line, c: LineCoverage) {
  const home = lineLabels[l].home;
  const cost = c.total ? `gideri ${tlShort(c.total)} (${home} ${amountShort(c.own)} + ortak ${amountShort(c.shared)})` : "gideri girilmemiş";
  const verdict = c.coverage === null ? "" : c.coverage >= 1 ? ` · kendini taşıyor${c.own ? `, ${home}'ü ${one(c.sales / c.own)} kez karşılıyor` : ""}` : ` · ${tlShort(c.total - c.sales)} eksik`;
  return `${tlShort(c.sales)} satış · ${cost}${verdict}`;
}

// ---- Ay kapanışı: last month in sentences, and a goal for the new one ----

export type MonthFacts = { month: string; revenue: number; expenses: number; gross: number; costedSales: number; trafo: number };

const roundUp = (v: number, step: number) => Math.ceil(v / step) * step;
const mean = (xs: number[]) => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : 0);

// The system's proposal for `month`, from the last whole months (three at most): sales a tenth up, at least 1,2× the
// usual Gider; coverage one step closer to 1,5×; margin not below the owners' 30 %; trafo a fifth up.
export function goalProposal(month: string, recent: MonthFacts[], last: Goal | null = null): GoalProposal {
  const withSales = recent.filter((m) => m.revenue > 0);
  if (!withSales.length) {
    return { month, revenue: defaultGoal.revenue!, coverage: defaultGoal.coverage!, margin: defaultGoal.margin!, trafoUnits: null, why: ["Geçmiş ay verisi yok; sahiplerin kuralı: ayda 1,5 milyon ciro, 1,5× karşılama, %30 marj."] };
  }
  const avgRevenue = mean(withSales.map((m) => m.revenue));
  const avgExpenses = mean(withSales.map((m) => m.expenses));
  const fromSales = avgRevenue * 1.1;
  const fromExpenses = avgExpenses * 1.2;
  const revenue = roundUp(Math.max(fromSales, fromExpenses), 50_000);
  const coverage = avgExpenses ? Math.min(1.5, Math.round((revenue / avgExpenses) * 10) / 10) : 1.5;
  const margins = withSales.filter((m) => m.costedSales > 0).map((m) => (m.gross / m.costedSales) * 100);
  const margin = Math.max(30, Math.round(mean(margins)));
  const avgTrafo = mean(withSales.map((m) => m.trafo));
  const trafoUnits = avgTrafo > 0 ? Math.ceil(avgTrafo * 1.2) : null;
  const names = withSales.map((m) => monthName(m.month)).join(", ");
  const why = [
    `Son ${withSales.length} ayın (${names}) ortalaması ${tlShort(avgRevenue)} ciro, ${tlShort(avgExpenses)} gider.`,
    fromExpenses > fromSales
      ? `Ciro ${tlShort(revenue)}: giderleri en az 1,2 kez karşılasın diye, satış ortalamasının %10 üstünden (${tlShort(fromSales)}) daha yüksek.`
      : `Ciro ${tlShort(revenue)}: satış ortalamasının %10 üstü, 50 bine yuvarlandı.`,
    `Karşılama ${times(coverage)}: bu ciro ortalama gidere bölününce çıkan, 1,5× tavanıyla.`,
    margins.length ? `Marj %${margin}: son ayların ortalaması${mean(margins) < 30 ? "nın üstünde, sahiplerin %30 kuralı" : ""}.` : "Marj %30: maliyeti bilinen satış yok, sahiplerin kuralı.",
    trafoUnits ? `Özel trafo ${trafoUnits} adet: ortalamanın beşte bir üstü.` : "Özel trafo hedefi yok: son aylarda trafo satışı görünmüyor.",
    last?.revenue ? `Geçen ayın hedefi ${tlShort(last.revenue)} idi.` : "",
  ].filter(Boolean);
  return { month, revenue, coverage, margin, trafoUnits, why };
}

export type ClosingFacts = MonthFacts & { goal: Goal | null; previousRevenue: number | null; collected: number; owedAtEnd: number; trafoGoal?: number | null };

// Last month in five short sentences and one "Öneri:" line.
export function closingSentences(f: ClosingFacts): string[] {
  const name = monthName(f.month);
  const s: string[] = [];
  const goal = f.goal?.revenue ?? null;
  s.push(goal ? `${name}'ta ${tlShort(f.revenue)} sattın; hedef ${tlShort(goal)}, ${f.revenue >= goal ? "tuttu" : `%${ofThem(Math.round((f.revenue / goal) * 100))}`}.` : `${name}'ta ${tlShort(f.revenue)} sattın; hedef girilmemişti.`);
  if (f.previousRevenue) s.push(`Önceki aya göre ${f.revenue >= f.previousRevenue ? "+" : "−"}%${Math.abs(Math.round((f.revenue / f.previousRevenue - 1) * 100))}.`);
  const coverage = f.expenses ? f.revenue / f.expenses : null;
  s.push(coverage === null ? "Gider girilmemiş; karşılama oranı hesaplanamadı." : `Karşılama ${times(coverage)}: ${tlShort(f.revenue)} ciro, ${tlShort(f.expenses)} gider${f.goal?.coverage ? `; hedef ${times(f.goal.coverage)}` : ""}.`);
  if (f.costedSales) s.push(`Brüt kâr marjı %${Math.round((f.gross / f.costedSales) * 100)}${f.goal?.margin ? ` (hedef %${f.goal.margin})` : ""}; net ${tlShort(f.gross - f.expenses)}.`);
  s.push(`${tlShort(f.collected)} tahsil edildi; ay sonunda ${tlShort(f.owedAtEnd)} bekliyordu.`);
  if (f.trafo || f.trafoGoal) s.push(`Özel trafo ${f.trafo} adet${f.trafoGoal ? ` (hedef ${f.trafoGoal})` : ""}.`);
  if (coverage !== null && coverage < 1) s.push(`Öneri: giderler cirodan büyük; önce bekleyen ${tlShort(f.owedAtEnd)} tahsilatı topla, sonra Satış destesindeki teklifleri kapat.`);
  else if (goal && f.revenue < goal) s.push("Öneri: hedef tutmadı ama giderler karşılandı; bu ay teklif isteğine aynı gün cevap kuralını koru, hedefi aşağı çekme.");
  else s.push("Öneri: iyi ay; hedefi bir adım yukarı al ve en yüksek faizli krediye erken ödeme yapmayı Hedefler'de kontrol et.");
  return s;
}

// The "ay hedeften sapıyor" card: where the month is and the steps that close the gap.
export function paceSentences(s: MonthStatus, w: SalesWaiting, overdue: { count: number; amount: number }) {
  const out: string[] = [];
  out.push(`${monthName(s.month)}'ın ${s.workingDaysPassed}. iş günü geçti, hedefin %${ofThem(Math.round((s.pct ?? 0) * 100))} tamam; bu noktada %${Math.round(((s.expectedByToday ?? 0) / (s.goal ?? 1)) * 100)} olmalıydı.`);
  out.push(`Bu tempoyla ay ${tlShort(s.projected)}'de biter, hedef ${tlShort(s.goal ?? 0)}.`);
  const steps: string[] = [];
  if (w.quotes.count) steps.push(`Satış destesindeki ${w.quotes.count} teklifi kapat (${tlShort(w.quotes.amount)})`);
  if (w.repeats.count) steps.push(`tekrar alım vakti gelen ${w.repeats.count} müşteriye yaz (${tlShort(w.repeats.amount)})`);
  if (overdue.count) steps.push(`vadesi geçen ${overdue.count} faturayı hatırlat (${tlShort(overdue.amount)}, ciroya değil kasaya girer)`);
  out.push(steps.length ? `Adımlar: ${steps.join("; ")}.` : "Satış destesinde bekleyen iş yok: açığı yeni teklif kapatır, bugün en az bir eski müşteriyi ara.");
  return out;
}

// ---- Tahsilat ----

export type TahsilatFacts = { invoiceNumber: string; issuedOn: string; amount: number; days: number; firm: string; person?: string | null };

export function tahsilatDraft(f: TahsilatFacts) {
  const due = addDays(f.issuedOn, overdueAfterDays);
  return {
    subject: `${f.invoiceNumber} no'lu fatura`,
    body: `Merhaba ${f.person?.trim() || f.firm},\n\n${dayText(f.issuedOn)} tarihli ${num(f.amount)} TL tutarındaki ${f.invoiceNumber} no'lu faturamızın vadesi ${dayText(due)}'ta doldu; kayıtlarımızda ödemesi görünmüyor. Ödeme yapıldıysa dekontu iletirseniz hemen kapatırız; yapılmadıysa bu hafta içinde bekliyoruz.\n\nTeşekkürler, iyi çalışmalar\nArtek Elektronik`,
  };
}

export type TahsilatCheckInput = {
  days: number;
  lastReminderDays: number | null; // days since this firm was last reminded; null: never
  openSalesCard: boolean; // the firm has an open card in the Satış destesi
  anyPaymentSince: string | null; // the last day any payment was entered, or null
  today: string;
};

export function tahsilatChecks(i: TahsilatCheckInput): DeckCheck[] {
  const checks: DeckCheck[] = [{ label: `Vade ${overdueAfterDays} günü geçti (${i.days} gün)`, ok: true }];
  checks.push(i.lastReminderDays !== null && i.lastReminderDays < remindAgainDays ? { label: `${i.lastReminderDays} gün önce hatırlatılmış`, ok: false } : { label: `Son ${remindAgainDays} günde bu firmaya hatırlatma yazılmadı`, ok: true });
  if (i.openSalesCard) checks.push({ label: "Satış destesinde açık işi var, metni nazik tuttum", ok: false });
  const since = i.anyPaymentSince ? daysBetween(i.anyPaymentSince, i.today) : null;
  if (since === null || since > remindAgainDays) checks.push({ label: since === null ? "Hiç ödeme girilmemiş; önce bankaya bak" : `${since} gündür ödeme girilmedi; önce bankaya bak`, ok: false });
  else checks.push({ label: "Ödemeler güncel", ok: true });
  return checks;
}

// ---- Kur ----

export type PricedProduct = { code: string; name: string; purchasePrice: number; purchaseCurrency: "USD" | "EUR" | "TRY"; salePrice: number; saleCurrency: "USD" | "EUR" | "TRY" };
export type Rates = { USD: number; EUR: number };

export const rateChangePct = (from: number, to: number) => (from ? (to / from - 1) * 100 : 0);

// TL sale prices that fell under cost + minMarginPct at today's rate, with a suggestion: cost + 30 %, rounded up.
export function priceSuggestions(products: PricedProduct[], rates: Rates, margin = minMarginPct) {
  return products.flatMap((p) => {
    if (p.saleCurrency !== "TRY" || p.purchaseCurrency === "TRY") return [];
    const costNow = p.purchasePrice * rates[p.purchaseCurrency];
    if (p.salePrice >= costNow * (1 + margin / 100)) return [];
    const target = costNow * 1.3;
    const step = target >= 100 ? 5 : target >= 10 ? 0.5 : 0.1;
    return [{ code: p.code, name: p.name, salePrice: p.salePrice, costNow: Math.round(costNow * 100) / 100, suggested: Math.round(roundUp(target, step) * 100) / 100 }];
  });
}

const money2 = (v: number) => new Intl.NumberFormat("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(v);

export function kurBody(items: { code: string; name: string; salePrice: number; costNow: number; suggested: number }[]) {
  return items.map((i) => `${i.name} (${i.code}): satış ${money2(i.salePrice)} TL, bugünkü maliyet ${money2(i.costNow)} TL → öneri ${money2(i.suggested)} TL`).join("\n");
}

// ---- Seri and the week ----

// "Deste N haftadır boş bırakılmadı": whole weeks back from the last one whose cards were all closed. A week with no
// cards neither breaks nor lengthens the run; this week counts once its last card is closed.
export function weekStreak(weeks: { week: string; total: number; open: number }[], today: string) {
  const byWeek = new Map(weeks.map((w) => [w.week, w]));
  const thisWeek = weekStart(today);
  const t = byWeek.get(thisWeek);
  const thisWeekDone = Boolean(t && t.total > 0 && t.open === 0);
  let count = thisWeekDone ? 1 : 0;
  for (let back = 1; back <= 26; back++) {
    const w = byWeek.get(addDays(thisWeek, -7 * back));
    if (!w || w.total === 0) continue;
    if (w.open > 0) break;
    count++;
  }
  return { weeks: count, thisWeekDone };
}

export type FinanceWeek = {
  invoiced: number; // net of the invoices issued in the week
  invoices: number;
  biggest: { name: string; amount: number } | null;
  collected: number; // payments entered in the week
  remindersSent: number;
  remindersPaid: number; // tahsilat cards sent before, paid within the week
  overdueLeft: { count: number; amount: number };
  rateChange: { currency: "USD" | "EUR"; pct: number } | null;
  pricesTouched: number; // products whose price was updated in the week
};

export function weeklyFinanceSentences(week: FinanceWeek, status: MonthStatus): string[] {
  const s: string[] = [];
  s.push(
    week.invoices === 0
      ? "Bu hafta fatura kesilmedi."
      : `Bu hafta ${week.invoices} fatura, ${tlShort(week.invoiced)} kesildi${week.biggest ? `, bunun ${tlShort(week.biggest.amount)}'si ${week.biggest.name}` : ""}; ${monthName(status.month)} hedefin ${status.pct === null ? "girilmemiş" : `%${toThe(Math.round(status.pct * 100))} geldi`}.`,
  );
  s.push(
    week.remindersSent || week.collected
      ? `${week.remindersSent ? `${week.remindersSent} tahsilat hatırlatması gönderildi, ${week.remindersPaid} tanesi ödendi; ` : ""}${tlShort(week.collected)} tahsilat girildi.${week.overdueLeft.count ? ` Vadesi geçen ${week.overdueLeft.count} fatura kaldı (${tlShort(week.overdueLeft.amount)}).` : ""}`
      : week.overdueLeft.count
        ? `Tahsilat girilmedi; vadesi geçen ${week.overdueLeft.count} fatura bekliyor (${tlShort(week.overdueLeft.amount)}).`
        : "Tahsilat girilmedi; vadesi geçen fatura yok.",
  );
  if (week.rateChange) s.push(`${week.rateChange.currency} ${week.rateChange.pct >= 0 ? "+" : "−"}%${one(Math.abs(week.rateChange.pct))}${week.pricesTouched ? `; ${week.pricesTouched} ürünün fiyatı güncellendi` : "; fiyat listesine dokunulmadı"}.`);
  if (week.overdueLeft.count) s.push(`Öneri: önce vadesi geçen ${tlShort(week.overdueLeft.amount)} tahsilatı hatırlat, ciro değil ama kasa; sonra Satış destesindeki teklifleri kapat.`);
  else if (status.pace !== null && status.pace < paceWarnShare && status.workingDaysLeft > 0) s.push(`Öneri: ay tempoda değil; bu hafta Satış destesini her gün bitir, hedefe günde ${tlShort(status.neededPerDay ?? 0)} gerekir.`);
  else if (week.rateChange && !week.pricesTouched && Math.abs(week.rateChange.pct) >= rateJumpPct) s.push("Öneri: kur zıpladı, fiyat listesi eski; kur kartındaki öneriyle listeyi bu hafta güncelle.");
  else s.push("Öneri: tempo iyi; aynı düzeni koru, Pazartesi tahsilatı gir, Cuma Satış destesini bitir.");
  return s;
}
