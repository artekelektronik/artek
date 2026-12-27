import { and, asc, desc, eq, gte, inArray, isNull, lte, ne, or, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "../db";
import { customer, customerNote, deckCard, exchangeRate, expense, financeCard, invoice, monthlyGoal, notification, payment, product, productPrice, quote, user, userPanel, userRole } from "../db/schema";
import { parseInput, UserError } from "./errors";
import { getRates, type Rates } from "./exchange-rates";
import { countedInvoice } from "./finance";
import { monthLabel, shortName, tlShort } from "./finance-calc";
import {
  bigInvoiceShare,
  closingSentences,
  closingWindowDays,
  dayText,
  financeDeckLimit,
  financeKindTitles,
  financeMinutes,
  gapSentence,
  goalProposal,
  kurBody,
  lineCoverage,
  lineOfExpense,
  monthEnd,
  monthName,
  monthSentences,
  monthStatus,
  orderFinanceDeck,
  overdueAfterDays,
  paceSentences,
  paceWarnFromDay,
  paceWarnShare,
  priceSuggestions,
  rateChangePct,
  rateJumpPct,
  remindAgainDays,
  skipReasons,
  tahsilatChecks,
  tahsilatDraft,
  weeklyFinanceSentences,
  weekStreak,
  type FinanceSkipReason,
  type MonthFacts,
  type SalesWaiting,
} from "./finance-deck-calc";
import { appUrl, sentSince } from "./finance-reminders";
import type { GoalInput } from "./goal-input";
import { defaultGoal, type Goal } from "./goals-calc";
import { issuedRevenue, saveGoal, trafoSold } from "./goals";
import { loadFinanceResults } from "./gross-profit";
import { requirePermission } from "./guard";
import { ofThem } from "./sales-deck-calc";
import { ratesOn } from "./historic-rates";
import { addPayment } from "./payments";
import { owed, paymentInput, paymentsTrackedFrom } from "./payment-state";
import { can } from "./permissions";
import { addDays, addMonths, istanbulDate, istanbulTimeOn, weekStart } from "./time";

// Finans destesi: the money cards on Finans · Genel bakış. The server deals them (cron and page load) in a fixed
// order; a person closes each with one press. Nothing goes out by itself: Gönder opens the person's mail app.

export type FinanceCardRow = typeof financeCard.$inferSelect;
type Candidate = Omit<typeof financeCard.$inferInsert, "forDay" | "id" | "status" | "createdAt">;

// ---- Facts the cards and the page are made from ----

// Ciro, Gider, Brüt kâr and trafo per month between two months (inclusive), the way Hedefler counts them.
async function monthFacts(from: string, to: string): Promise<Map<string, MonthFacts>> {
  const [revenue, trafo, results] = await Promise.all([issuedRevenue(`${from}-01`, monthEnd(to)), trafoSold(`${from}-01`, monthEnd(to)), loadFinanceResults({ from: `${from}-01`, to: monthEnd(to), usd: false })]);
  const facts = new Map<string, MonthFacts>();
  const at = (m: string) => facts.get(m) ?? facts.set(m, { month: m, revenue: 0, expenses: 0, gross: 0, costedSales: 0, trafo: 0 }).get(m)!;
  for (const r of revenue) at(r.month).revenue = r.revenue;
  for (const r of trafo) at(r.month).trafo = r.units;
  for (const m of results.months) Object.assign(at(m.month), { expenses: m.expenses, gross: m.gross, costedSales: m.costedSales });
  return facts;
}

const asGoal = (r: typeof monthlyGoal.$inferSelect | undefined): Goal | null =>
  r ? { revenue: r.revenue === null ? null : Number(r.revenue), coverage: r.coverage === null ? null : Number(r.coverage), growth: r.growth === null ? null : Number(r.growth), margin: r.margin === null ? null : Number(r.margin), receivables: r.receivables === null ? null : Number(r.receivables), trafoUnits: r.trafoUnits } : null;

async function goalOf(month: string) {
  const [row] = await db.select().from(monthlyGoal).where(eq(monthlyGoal.month, month));
  return asGoal(row);
}

// Confirmed sales (no İade) dated by `asOf` with what was paid on them by then; `owed` > 0 is a receivable.
export async function openReceivables(asOf: string) {
  const paid = db
    .select({ invoiceId: payment.invoiceId, amount: sql<string>`sum(${payment.amount})`.as("amount"), lastOn: sql<string>`max(${payment.paidOn})`.as("last_on") })
    .from(payment)
    .where(lte(payment.paidOn, asOf))
    .groupBy(payment.invoiceId)
    .as("paid");
  const rows = await db
    .select({
      invoiceId: invoice.id,
      number: invoice.number,
      issuedOn: invoice.issuedOn,
      customerId: invoice.customerId,
      customerName: sql<string>`coalesce(${customer.name}, ${invoice.buyer}->>'name')`,
      email: sql<string | null>`coalesce(${customer.email}, ${invoice.buyer}->>'email')`,
      optOut: customer.emailOptOutAt,
      total: invoice.totalAmount,
      paid: paid.amount,
    })
    .from(invoice)
    .leftJoin(customer, eq(customer.id, invoice.customerId))
    .leftJoin(paid, eq(paid.invoiceId, invoice.id))
    .where(and(countedInvoice, ne(invoice.type, "IADE"), gte(invoice.issuedOn, paymentsTrackedFrom), lte(invoice.issuedOn, asOf)));
  return rows
    .map((r) => ({ ...r, total: Number(r.total), paid: Number(r.paid ?? 0), owed: owed(Number(r.total), Number(r.paid ?? 0)) }))
    .filter((r) => r.owed > 0)
    .sort((a, b) => b.owed - a.owed);
}

const overdueOn = (today: string) => addDays(today, -overdueAfterDays);

// Rough amounts of what waits in the Satış destesi: open teklif cards by their Fiyat çalışması, open tekrar alım cards
// by the firm's usual invoice.
async function salesWaiting(): Promise<SalesWaiting> {
  const open = await db.select({ kind: deckCard.kind, refId: deckCard.refId, customerId: deckCard.customerId }).from(deckCard).where(and(eq(deckCard.status, "bekliyor"), inArray(deckCard.kind, ["teklif", "tekrar_alim"])));
  const quoteIds = open.filter((c) => c.kind === "teklif").map((c) => c.refId);
  const firmIds = open.filter((c) => c.kind === "tekrar_alim" && c.customerId).map((c) => c.customerId!);
  const [quotes, usual] = await Promise.all([
    quoteIds.length ? db.select({ id: quote.id, unitPrice: quote.unitPrice, quantity: quote.quantity }).from(quote).where(inArray(quote.id, quoteIds)) : [],
    firmIds.length
      ? db
          .select({ customerId: invoice.customerId, avg: sql<string>`avg(${invoice.netAmount})` })
          .from(invoice)
          .where(and(countedInvoice, ne(invoice.type, "IADE"), inArray(invoice.customerId, firmIds)))
          .groupBy(invoice.customerId)
      : [],
  ]);
  const usualOf = new Map(usual.map((u) => [u.customerId, Number(u.avg)]));
  return {
    quotes: { count: quoteIds.length, amount: quotes.reduce((s, q) => s + Number(q.unitPrice ?? 0) * Number(q.quantity), 0) },
    repeats: { count: firmIds.length, amount: firmIds.reduce((s, id) => s + (usualOf.get(id) ?? 0), 0) },
  };
}

// ---- Candidates, in the fixed order ----

const card = (kind: Candidate["kind"], rest: Omit<Candidate, "kind" | "title" | "minutes">): Candidate => ({ kind, title: financeKindTitles[kind], minutes: financeMinutes[kind], ...rest });

// (a) Ay kapanışı: in the first days of a month, last month in sentences and a goal proposal for this one.
async function closingCard(today: string): Promise<Candidate[]> {
  if (Number(today.slice(8, 10)) > closingWindowDays) return [];
  const thisMonth = today.slice(0, 7);
  const last = addMonths(thisMonth, -1);
  const [facts, lastGoal, thisGoal, paid, owedRows] = await Promise.all([monthFacts(addMonths(last, -3), last), goalOf(last), goalOf(thisMonth), db.select({ sum: sql<string>`sum(${payment.amount})` }).from(payment).where(and(gte(payment.paidOn, `${last}-01`), lte(payment.paidOn, monthEnd(last)))), openReceivables(monthEnd(last))]);
  const f = facts.get(last) ?? { month: last, revenue: 0, expenses: 0, gross: 0, costedSales: 0, trafo: 0 };
  const recent = [addMonths(last, -2), addMonths(last, -1), last].flatMap((m) => facts.get(m) ?? []);
  const proposal = goalProposal(thisMonth, recent, lastGoal);
  const sentences = closingSentences({ ...f, goal: lastGoal, previousRevenue: facts.get(addMonths(last, -1))?.revenue ?? null, collected: Number(paid[0]?.sum ?? 0), owedAtEnd: owedRows.reduce((s, r) => s + r.owed, 0), trafoGoal: lastGoal?.trafoUnits ?? null });
  const already = thisGoal ? ` ${monthName(thisMonth)} için hedef zaten girilmiş (${thisGoal.revenue ? tlShort(thisGoal.revenue) : "ciro yok"}); kaydedersen öneri onun yerine geçer.` : "";
  return [
    card("ay_kapanisi", {
      refId: last,
      customerId: null,
      name: monthLabel(last),
      why: `${monthName(last)} bitti. Aşağıda ayın özeti ve ${monthName(thisMonth)} için önerdiğim hedef var; sen ve Adnan Bey bakıp koyarsınız, ben yalnızca öneririm.${already}`,
      to: null,
      subject: null,
      body: null,
      checks: [
        { label: f.expenses ? `${monthName(last)} giderleri girilmiş (${tlShort(f.expenses)})` : `${monthName(last)} için gider girilmemiş; karşılama oranı eksik`, ok: f.expenses > 0 },
        { label: lastGoal ? `${monthName(last)} hedefi vardı` : `${monthName(last)} için hedef girilmemişti`, ok: Boolean(lastGoal) },
        { label: recent.length >= 3 ? "Öneri son 3 ayın gerçeğinden" : `Öneri ${recent.length} ayın gerçeğinden; az veri`, ok: recent.length >= 3 },
      ],
      data: { proposal, sentences },
    }),
  ];
}

// (b) Gidişat: from the 10th on, when the month runs well under its pace; once a week.
async function paceCard(today: string, status: ReturnType<typeof monthStatus>, waiting: SalesWaiting, overdue: { count: number; amount: number }): Promise<Candidate[]> {
  if (Number(today.slice(8, 10)) < paceWarnFromDay || status.pace === null || status.pace >= paceWarnShare || status.workingDaysLeft === 0) return [];
  return [
    card("gidisat", {
      refId: `${status.month}:${weekStart(today)}`,
      customerId: null,
      name: monthLabel(status.month),
      why: `Ayın temposu hedefin %${ofThem(Math.round(status.pace * 100))} kadar. Erken söylüyorum ki ay sonunda sürpriz olmasın; adımlar aşağıda, kartlar Satış destesinde.`,
      to: null,
      subject: null,
      body: null,
      checks: [
        { label: `Hedef ${tlShort(status.goal ?? 0)}, bugüne kadar ${tlShort(status.revenue)}`, ok: true },
        { label: waiting.quotes.count + waiting.repeats.count ? `Satış destesinde ${waiting.quotes.count + waiting.repeats.count} açık iş var` : "Satış destesinde açık iş yok", ok: waiting.quotes.count + waiting.repeats.count > 0 },
      ],
      data: { sentences: paceSentences(status, waiting, overdue) },
    }),
  ];
}

// (c) Tahsilat: a confirmed sale unpaid thirty days on, with an address to write to; the biggest first.
async function tahsilatCards(today: string, receivables: Awaited<ReturnType<typeof openReceivables>>, remindedFirms: Map<string, number>, openSalesFirms: Set<string>, lastPaymentOn: string | null): Promise<Candidate[]> {
  return receivables
    .filter((r) => r.issuedOn <= overdueOn(today) && r.email && !r.optOut)
    .map((r) => {
      const days = Math.round((Date.parse(`${today}T12:00:00Z`) - Date.parse(`${r.issuedOn}T12:00:00Z`)) / 86_400_000);
      const firm = shortName(r.customerName);
      const draft = tahsilatDraft({ invoiceNumber: r.number, issuedOn: r.issuedOn, amount: r.owed, days, firm });
      const reminded = r.customerId ? (remindedFirms.get(r.customerId) ?? null) : null;
      return card("tahsilat", {
        refId: r.invoiceId,
        customerId: r.customerId,
        name: firm,
        why: `${dayText(r.issuedOn)}'ta kesilen ${tlShort(r.total)}'lik (KDV dahil) ${r.number} no'lu faturaya ${r.paid ? `${tlShort(r.paid)} ödeme girilmiş, ${tlShort(r.owed)} açık` : "ödeme girilmemiş"}. Vade ${overdueAfterDays} gün; ${days - overdueAfterDays} gün geçti. Nazik bir hatırlatma yazdım; para geldiyse Ödendi de, ben kaydederim.`,
        to: r.email,
        subject: draft.subject,
        body: draft.body,
        checks: tahsilatChecks({ days, lastReminderDays: reminded, openSalesCard: r.customerId ? openSalesFirms.has(r.customerId) : false, anyPaymentSince: lastPaymentOn, today }),
        data: { amount: r.owed, invoiceNumber: r.number },
      });
    });
}

// (d) Kur: USD or EUR moved since the prices were last touched, and TL sale prices fell under cost + 20 %.
// `rates`: today's, fetched from TCMB unless given (tests).
async function kurCard(today: string, rates?: Rates | null): Promise<Candidate[]> {
  const [last] = await db.select({ at: sql<Date | null>`max(${productPrice.updatedAt})` }).from(productPrice);
  if (!last?.at) return [];
  const since = istanbulDate(new Date(last.at));
  if (since === today) return [];
  rates = rates === undefined ? await getRates() : rates;
  if (!rates) return [];
  const then = (await ratesOn([since])).get(since);
  if (!then) return [];
  const moves = (["USD", "EUR"] as const).map((c) => ({ currency: c, pct: rateChangePct(then[c], rates[c]), from: then[c], to: rates[c] })).sort((a, b) => Math.abs(b.pct) - Math.abs(a.pct));
  const move = moves[0];
  if (Math.abs(move.pct) < rateJumpPct) return [];
  const rows = await db
    .select({ code: product.code, name: product.name, purchasePrice: productPrice.purchasePrice, purchaseCurrency: productPrice.purchaseCurrency, salePrice: productPrice.salePrice, saleCurrency: productPrice.saleCurrency })
    .from(productPrice)
    .innerJoin(product, eq(product.id, productPrice.productId))
    .where(and(isNull(product.archivedAt), sql`${productPrice.purchasePrice} is not null`, sql`${productPrice.salePrice} is not null`));
  const items = priceSuggestions(
    rows.map((r) => ({ code: r.code, name: r.name, purchasePrice: Number(r.purchasePrice), purchaseCurrency: r.purchaseCurrency, salePrice: Number(r.salePrice), saleCurrency: r.saleCurrency })),
    rates,
  );
  if (!items.length) return [];
  const sign = move.pct >= 0 ? "+" : "−";
  return [
    card("kur", {
      refId: `${move.currency}:${weekStart(today)}`,
      customerId: null,
      name: `${move.currency} ${sign}%${Math.abs(move.pct).toLocaleString("tr-TR", { maximumFractionDigits: 1 })}`,
      why: `Fiyat listesine en son ${dayText(since)}'ta dokunuldu; o günden beri ${move.currency} ${sign}%${Math.abs(move.pct).toLocaleString("tr-TR", { maximumFractionDigits: 1 })}. ${items.length} ürünün TL satış fiyatı bugünkü maliyetin %20 üstünün altında kaldı. Öneriler aşağıda; fiyatlar Ürünler'den değişir, ben değiştirmem.`,
      to: null,
      subject: null,
      body: kurBody(items),
      checks: [
        { label: `${move.currency} ${then[move.currency].toLocaleString("tr-TR", { maximumFractionDigits: 2 })} → ${rates[move.currency].toLocaleString("tr-TR", { maximumFractionDigits: 2 })}`, ok: true },
        { label: `${items.length} ürün maliyete yaklaştı`, ok: false },
      ],
      data: { products: items, rateChange: { currency: move.currency, from: move.from, to: move.to, since } },
    }),
  ];
}

// (e) Büyük fatura: an invoice of the last days worth a good share of the month's goal.
async function bigInvoiceCards(today: string, status: ReturnType<typeof monthStatus>): Promise<Candidate[]> {
  const goal = status.goal ?? defaultGoal.revenue!;
  const rows = await db
    .select({ id: invoice.id, number: invoice.number, issuedOn: invoice.issuedOn, customerId: invoice.customerId, net: invoice.netAmount, name: sql<string>`coalesce(${customer.name}, ${invoice.buyer}->>'name')` })
    .from(invoice)
    .leftJoin(customer, eq(customer.id, invoice.customerId))
    .where(and(isNull(invoice.archivedAt), ne(invoice.type, "IADE"), gte(invoice.issuedOn, addDays(today, -3)), lte(invoice.issuedOn, today), gte(invoice.netAmount, String(goal * bigInvoiceShare))))
    .orderBy(desc(invoice.netAmount));
  return rows.map((r) => {
    const net = Number(r.net);
    const before = Math.round(((status.revenue - net) / goal) * 100);
    const after = Math.round((status.revenue / goal) * 100);
    return card("buyuk_fatura", {
      refId: r.id,
      customerId: r.customerId,
      name: shortName(r.name),
      why: `${dayText(r.issuedOn)}'ta ${shortName(r.name)} için ${tlShort(net)} (KDV hariç) fatura kesildi: hedefin %${Math.round(bigInvoiceShare * 100)}'inden büyük. ${monthName(status.month)} hedefi: %${Math.max(0, before)} → %${after}. Böyle bir fatura kesildiğinde Hedefler'deki kredi önerisine bakmakta fayda var.`,
      to: null,
      subject: null,
      body: null,
      checks: [{ label: `Fatura ${r.number}, ${tlShort(net)}`, ok: true }],
      data: { amount: net, invoiceNumber: r.number },
    });
  });
}

// What the running month looks like, from the goal and the invoices.
async function runningMonth(today: string) {
  const month = today.slice(0, 7);
  const [facts, goal] = await Promise.all([monthFacts(addMonths(month, -1), month), goalOf(month)]);
  const revenue = facts.get(month)?.revenue ?? 0;
  return { status: monthStatus({ today, revenue, goal: goal?.revenue ?? (goal ? null : defaultGoal.revenue), previousRevenue: facts.get(addMonths(month, -1))?.revenue ?? null }), goal, facts };
}

// Deals today's cards: carries over what is still open, adds new ones in the fixed order up to the limit. Safe to run
// again: a month, week or invoice already dealt is not dealt twice, a firm is reminded once in two weeks, "Sonra"
// comes back the next day.
export async function buildFinanceDeck(today: string, rates?: Rates | null) {
  const since14 = istanbulTimeOn(addDays(today, -remindAgainDays));
  const all = await db.select().from(financeCard).where(or(eq(financeCard.status, "bekliyor"), ne(financeCard.kind, "tahsilat"), gte(financeCard.decidedAt, since14)));
  const open = all.filter((c) => c.status === "bekliyor");
  const room = financeDeckLimit - open.length;
  if (room <= 0) return { dealt: 0, open: open.length };

  // A Sonra pressed before today comes back; everything else dealt stays dealt (a tahsilat for two weeks).
  const blocked = new Set(all.filter((c) => c.status !== "sonra" || c.forDay === today || (c.decidedAt && istanbulDate(c.decidedAt) === today)).map((c) => `${c.kind}:${c.refId}`));
  const remindedFirms = new Map<string, number>();
  for (const c of all) {
    if (c.kind !== "tahsilat" || !c.customerId || c.status !== "gonderildi" || !c.decidedAt) continue;
    const days = Math.round((Date.parse(`${today}T12:00:00Z`) - Date.parse(`${istanbulDate(c.decidedAt)}T12:00:00Z`)) / 86_400_000);
    if (!remindedFirms.has(c.customerId) || remindedFirms.get(c.customerId)! > days) remindedFirms.set(c.customerId, days);
  }
  const firmsToday = new Set(all.filter((c) => c.customerId && (c.status === "bekliyor" || c.forDay === today)).map((c) => c.customerId));

  const { status } = await runningMonth(today);
  const [waiting, receivables, openSales, lastPayment] = await Promise.all([
    salesWaiting(),
    openReceivables(today),
    db.select({ customerId: deckCard.customerId }).from(deckCard).where(and(eq(deckCard.status, "bekliyor"), sql`${deckCard.customerId} is not null`)),
    db.select({ on: sql<string | null>`max(${payment.paidOn})` }).from(payment),
  ]);
  const overdueRows = receivables.filter((r) => r.issuedOn <= overdueOn(today));
  const overdue = { count: overdueRows.length, amount: overdueRows.reduce((s, r) => s + r.owed, 0) };
  const openSalesFirms = new Set(openSales.map((r) => r.customerId!));

  const candidates = [...(await closingCard(today)), ...(await paceCard(today, status, waiting, overdue)), ...(await tahsilatCards(today, receivables, remindedFirms, openSalesFirms, lastPayment[0]?.on ?? null)), ...(await kurCard(today, rates)), ...(await bigInvoiceCards(today, status))];
  const chosen: Candidate[] = [];
  for (const c of candidates) {
    if (chosen.length >= room) break;
    if (blocked.has(`${c.kind}:${c.refId}`)) continue;
    if (c.kind === "tahsilat" && c.customerId && (firmsToday.has(c.customerId) || (remindedFirms.get(c.customerId) ?? Infinity) < remindAgainDays)) continue;
    blocked.add(`${c.kind}:${c.refId}`);
    if (c.customerId) firmsToday.add(c.customerId);
    chosen.push(c);
  }
  if (!chosen.length) return { dealt: 0, open: open.length };
  const rows = await db
    .insert(financeCard)
    .values(chosen.map((c) => ({ ...c, forDay: today })))
    .onConflictDoNothing()
    .returning({ id: financeCard.id });
  return { dealt: rows.length, open: open.length + rows.length };
}

// ---- What the page shows ----

export type FinanceDeckView = Awaited<ReturnType<typeof getFinanceDeck>>;

export async function getFinanceDeck(headers: Headers, { now = new Date() } = {}) {
  const actor = await requirePermission(headers, "finance.view");
  const today = istanbulDate(now);
  const month = today.slice(0, 7);
  await buildFinanceDeck(today);
  const { status, goal, facts } = await runningMonth(today);
  const [cards, waiting, results, spent, weeks, week, receivables, trafo] = await Promise.all([
    db.select().from(financeCard).where(or(eq(financeCard.status, "bekliyor"), gte(financeCard.decidedAt, istanbulTimeOn(today)))).orderBy(asc(financeCard.createdAt)),
    salesWaiting(),
    loadFinanceResults({ from: `${month}-01`, to: today, usd: false }),
    db.select({ category: expense.category, description: expense.description, party: expense.party, netAmount: expense.netAmount }).from(expense).where(and(gte(expense.spentOn, `${month}-01`), lte(expense.spentOn, today))),
    deckWeeks(today),
    weeklyFinanceSummary(today),
    openReceivables(today),
    trafoSold(`${month}-01`, monthEnd(month)),
  ]);
  const open = orderFinanceDeck(cards.filter((c) => c.status === "bekliyor"));
  const doneToday = cards.filter((c) => c.status !== "bekliyor" && c.decidedAt && istanbulDate(c.decidedAt) === today).sort((a, b) => b.decidedAt!.getTime() - a.decidedAt!.getTime());
  const warnings = new Map<string, number>();
  for (const c of [...open, ...doneToday]) for (const k of c.checks) if (!k.ok) warnings.set(k.label, (warnings.get(k.label) ?? 0) + 1);

  const f = facts.get(month);
  const coverage = f?.expenses ? f.revenue / f.expenses : null;
  const previous = facts.get(addMonths(month, -1));
  const lines = lineCoverage(
    { uretim: results.split.trafo.sales, ticaret: results.split.ticari.sales },
    spent.map((e) => ({ line: lineOfExpense(e), amount: Number(e.netAmount) })),
  );
  const overdueRows = receivables.filter((r) => r.issuedOn <= overdueOn(today));
  const text = monthSentences(status, today);
  return {
    today,
    canEdit: can(actor, "finance.edit"),
    status,
    headline: text.headline,
    detail: text.detail,
    gap: gapSentence(status, waiting),
    goalByDefault: !goal,
    month: {
      coverage,
      coverageGoal: goal?.coverage ?? (goal ? null : defaultGoal.coverage),
      previousCoverage: previous?.expenses ? previous.revenue / previous.expenses : null,
      expenses: f?.expenses ?? 0,
      margin: f?.costedSales ? (f.gross / f.costedSales) * 100 : null,
      marginGoal: goal?.margin ?? (goal ? null : defaultGoal.margin),
      trafo: trafo.find((t) => t.month === month)?.units ?? 0,
      trafoGoal: goal?.trafoUnits ?? null,
    },
    lines,
    open,
    doneToday,
    total: open.length + doneToday.length,
    minutesLeft: open.reduce((s, c) => s + c.minutes, 0),
    results: await monthDeckResults(month),
    streak: weekStreak(weeks, today),
    warnings: [...warnings].map(([label, count]) => ({ label, count })),
    overdue: { count: overdueRows.length, amount: overdueRows.reduce((s, r) => s + r.owed, 0), inDeck: open.filter((c) => c.kind === "tahsilat").length },
    week,
  };
}

// Cards per week with how many are still open, for the run.
async function deckWeeks(today: string) {
  const rows = await db
    .select({ day: financeCard.forDay, total: sql<number>`count(*)::int`, open: sql<number>`count(*) filter (where ${financeCard.status} = 'bekliyor')::int` })
    .from(financeCard)
    .where(gte(financeCard.forDay, addDays(today, -26 * 7)))
    .groupBy(financeCard.forDay);
  const byWeek = new Map<string, { week: string; total: number; open: number }>();
  for (const r of rows) {
    const week = weekStart(r.day);
    const w = byWeek.get(week) ?? { week, total: 0, open: 0 };
    w.total += r.total;
    w.open += r.open;
    byWeek.set(week, w);
  }
  return [...byWeek.values()];
}

// "Desteden çıkan": money that came in on reminded invoices after the reminder, and prices touched after a kur card.
export async function monthDeckResults(month: string) {
  const from = istanbulTimeOn(`${month}-01`);
  const cards = await db
    .select({ id: financeCard.id, kind: financeCard.kind, name: financeCard.name, refId: financeCard.refId, status: financeCard.status, outcome: financeCard.outcome, decidedAt: financeCard.decidedAt })
    .from(financeCard)
    .where(and(inArray(financeCard.kind, ["tahsilat", "kur"]), inArray(financeCard.status, ["gonderildi", "yapildi"]), gte(financeCard.decidedAt, istanbulTimeOn(addDays(`${month}-01`, -remindAgainDays)))));
  const reminders = cards.filter((c) => c.kind === "tahsilat");
  const payments = reminders.length
    ? await db.select({ invoiceId: payment.invoiceId, amount: payment.amount, paidOn: payment.paidOn, createdAt: payment.createdAt }).from(payment).where(and(inArray(payment.invoiceId, reminders.map((c) => c.refId)), gte(payment.createdAt, from)))
    : [];
  let collected = 0;
  const paidNames: string[] = [];
  for (const c of reminders) {
    const hit = payments.filter((p) => p.invoiceId === c.refId && p.createdAt >= c.decidedAt!);
    if (!hit.length) continue;
    collected += hit.reduce((s, p) => s + Number(p.amount), 0);
    paidNames.push(c.name);
  }
  const kur = cards.filter((c) => c.kind === "kur" && c.decidedAt! >= from);
  const touched = kur.length ? await db.select({ n: sql<number>`count(*)::int` }).from(productPrice).where(gte(productPrice.updatedAt, kur.reduce((m, c) => (c.decidedAt! < m ? c.decidedAt! : m), kur[0].decidedAt!))) : [{ n: 0 }];
  return {
    remindersSent: reminders.filter((c) => c.decidedAt! >= from && c.status === "gonderildi").length,
    remindersPaid: paidNames.length,
    collected,
    paidNames,
    pricesTouched: touched[0].n,
    kurCards: kur.length,
  };
}

// ---- One press per card ----

async function openCard(id: string) {
  const [c] = await db.select().from(financeCard).where(eq(financeCard.id, id));
  if (!c) throw new UserError("Kart bulunamadı.");
  if (c.status !== "bekliyor") throw new UserError("Bu kart zaten kapatıldı.");
  return c;
}

const textInput = z.object({
  id: z.uuid(),
  subject: z.string().trim().min(1, { error: "Konu boş olamaz." }).max(200),
  body: z.string().trim().min(1, { error: "Metin boş olamaz." }).max(5000),
});

// Gönder on a tahsilat card: the text is kept, the card closed, a note left on the firm. The mail itself opens in the
// person's mail app from the browser.
export async function sendFinanceCard(headers: Headers, input: z.input<typeof textInput>) {
  const actor = await requirePermission(headers, "finance.edit");
  const data = parseInput(textInput, input);
  const c = await openCard(data.id);
  if (c.kind !== "tahsilat") throw new UserError("Bu kartta gönderilecek bir yazı yok.");
  await db.transaction(async (tx) => {
    await tx.update(financeCard).set({ status: "gonderildi", subject: data.subject, body: data.body, decidedAt: new Date(), decidedBy: actor.userId }).where(eq(financeCard.id, c.id));
    if (c.customerId) await tx.insert(customerNote).values({ customerId: c.customerId, userId: actor.userId, body: `Tahsilat hatırlatması gönderildi (${c.to ?? "—"}): ${data.subject}\n\n${data.body}` });
  });
}

export async function saveFinanceCardText(headers: Headers, input: z.input<typeof textInput>) {
  await requirePermission(headers, "finance.edit");
  const data = parseInput(textInput, input);
  await openCard(data.id);
  await db.update(financeCard).set({ subject: data.subject, body: data.body }).where(eq(financeCard.id, data.id));
}

// Sonra: closed for today, dealt again tomorrow if still due.
export async function laterFinanceCard(headers: Headers, id: string) {
  const actor = await requirePermission(headers, "finance.edit");
  const c = await openCard(id);
  await db.update(financeCard).set({ status: "sonra", decidedAt: new Date(), decidedBy: actor.userId }).where(eq(financeCard.id, c.id));
}

const skipInput = z.object({ id: z.uuid(), reason: z.enum(Object.keys(skipReasons) as [FinanceSkipReason, ...FinanceSkipReason[]], { error: "Sebep seçin." }) });

export async function skipFinanceCard(headers: Headers, input: z.input<typeof skipInput>) {
  const actor = await requirePermission(headers, "finance.edit");
  const data = parseInput(skipInput, input);
  const c = await openCard(data.id);
  await db.update(financeCard).set({ status: "atlandi", outcome: data.reason, decidedAt: new Date(), decidedBy: actor.userId }).where(eq(financeCard.id, c.id));
}

// Okudum / Fiyatları gördüm: a card that only tells something is closed as done.
export async function doneFinanceCard(headers: Headers, id: string) {
  const actor = await requirePermission(headers, "finance.edit");
  const c = await openCard(id);
  if (c.kind === "tahsilat" || c.kind === "ay_kapanisi") throw new UserError("Bu kart Okudum ile kapanmaz.");
  await db.update(financeCard).set({ status: "yapildi", outcome: c.kind === "kur" ? "fiyatlar" : "okundu", decidedAt: new Date(), decidedBy: actor.userId }).where(eq(financeCard.id, c.id));
}

const paidInput = z.object({ id: z.uuid() }).extend(paymentInput.shape);

// Ödendi on a tahsilat card: the payment is entered on the invoice, the card closed.
export async function paidFinanceCard(headers: Headers, input: z.input<typeof paidInput>) {
  const actor = await requirePermission(headers, "finance.edit");
  const { id, ...rest } = parseInput(paidInput, input);
  const c = await openCard(id);
  if (c.kind !== "tahsilat") throw new UserError("Bu kart bir tahsilat değil.");
  const decidedAt = new Date(); // before the payment, so the payment counts as the card's result
  await addPayment(headers, c.refId, rest);
  await db.update(financeCard).set({ status: "yapildi", outcome: "odendi", decidedAt, decidedBy: actor.userId }).where(eq(financeCard.id, c.id));
}

export type GoalCardInput = { id: string } & Omit<GoalInput, "month">;

// Hedefi kaydet on an ay kapanışı card: the proposal, as edited, becomes the month's goals (checked by saveGoal).
export async function saveGoalFromCard(headers: Headers, input: GoalCardInput) {
  const actor = await requirePermission(headers, "finance.edit");
  const { id } = parseInput(z.object({ id: z.uuid() }), { id: input.id });
  const c = await openCard(id);
  if (c.kind !== "ay_kapanisi" || !c.data.proposal) throw new UserError("Bu kartta hedef önerisi yok.");
  await saveGoal(headers, { month: c.data.proposal.month, revenue: input.revenue, coverage: input.coverage, growth: input.growth, margin: input.margin, receivables: input.receivables, trafoUnits: input.trafoUnits });
  await db.update(financeCard).set({ status: "yapildi", outcome: "hedef", decidedAt: new Date(), decidedBy: actor.userId }).where(eq(financeCard.id, c.id));
}

// Geri al: a card closed today opens again; a payment or a goal already written stays, so those cards don't come back.
export async function reopenFinanceCard(headers: Headers, id: string) {
  await requirePermission(headers, "finance.edit");
  const [c] = await db.select().from(financeCard).where(eq(financeCard.id, id));
  if (!c) throw new UserError("Kart bulunamadı.");
  if (c.status === "bekliyor") throw new UserError("Bu kart zaten açık.");
  if (!c.decidedAt || istanbulDate(c.decidedAt) !== istanbulDate(new Date())) throw new UserError("Yalnızca bugün kapatılan kart geri alınır.");
  if (c.outcome === "odendi") throw new UserError("Ödeme girildi; yanlışsa faturanın sayfasından silinir.");
  if (c.outcome === "hedef") throw new UserError("Hedef kaydedildi; Hedefler'den değiştirilir.");
  await db.transaction(async (tx) => {
    await tx.update(financeCard).set({ status: "bekliyor", outcome: null, decidedAt: null, decidedBy: null }).where(eq(financeCard.id, c.id));
    await tx.delete(financeCard).where(and(eq(financeCard.kind, c.kind), eq(financeCard.refId, c.refId), eq(financeCard.status, "bekliyor"), ne(financeCard.id, c.id), gte(financeCard.createdAt, c.decidedAt!)));
    if (c.customerId && c.status === "gonderildi") await tx.delete(customerNote).where(and(eq(customerNote.customerId, c.customerId), gte(customerNote.createdAt, c.decidedAt!), sql`${customerNote.body} like 'Tahsilat hatırlatması gönderildi%'`));
  });
}

// ---- Haftanın özeti ----

// The whole week from `monday`, counted from invoices, payments, cards, rates and prices.
export async function weeklyFinanceStats(monday: string) {
  const sunday = addDays(monday, 6);
  const from = istanbulTimeOn(monday);
  const to = istanbulTimeOn(addDays(monday, 7));
  const [invoices, paid, sent, paidOnReminded, left, rates, touched] = await Promise.all([
    db
      .select({ net: invoice.netAmount, name: sql<string>`coalesce(${customer.name}, ${invoice.buyer}->>'name')` })
      .from(invoice)
      .leftJoin(customer, eq(customer.id, invoice.customerId))
      .where(and(isNull(invoice.archivedAt), ne(invoice.type, "IADE"), gte(invoice.issuedOn, monday), lte(invoice.issuedOn, sunday))),
    db.select({ sum: sql<string>`sum(${payment.amount})` }).from(payment).where(and(gte(payment.paidOn, monday), lte(payment.paidOn, sunday))),
    db.select({ n: sql<number>`count(*)::int` }).from(financeCard).where(and(eq(financeCard.kind, "tahsilat"), eq(financeCard.status, "gonderildi"), gte(financeCard.decidedAt, from), lte(financeCard.decidedAt, to))),
    db
      .select({ n: sql<number>`count(distinct ${financeCard.refId})::int` })
      .from(financeCard)
      .innerJoin(payment, sql`${payment.invoiceId}::text = ${financeCard.refId}`)
      .where(and(eq(financeCard.kind, "tahsilat"), eq(financeCard.status, "gonderildi"), lte(financeCard.decidedAt, to), gte(payment.paidOn, monday), lte(payment.paidOn, sunday))),
    openReceivables(sunday),
    // Only rates already kept (costing fills them); the week's summary never waits on TCMB.
    db.select().from(exchangeRate).where(inArray(exchangeRate.date, [monday, sunday])),
    db.select({ n: sql<number>`count(*)::int` }).from(productPrice).where(and(gte(productPrice.updatedAt, from), lte(productPrice.updatedAt, to))),
  ]);
  const biggest = invoices.toSorted((a, b) => Number(b.net) - Number(a.net))[0];
  const overdueRows = left.filter((r) => r.issuedOn <= overdueOn(sunday));
  const rateOn = (day: string) => {
    const r = rates.find((x) => x.date === day);
    return r ? { USD: Number(r.usd), EUR: Number(r.eur) } : null;
  };
  const a = rateOn(monday);
  const b = rateOn(sunday);
  const change = a && b ? (["USD", "EUR"] as const).map((c) => ({ currency: c, pct: rateChangePct(a[c], b[c]) })).sort((x, y) => Math.abs(y.pct) - Math.abs(x.pct))[0] : null;
  return {
    invoiced: invoices.reduce((s, i) => s + Number(i.net), 0),
    invoices: invoices.length,
    biggest: biggest ? { name: shortName(biggest.name), amount: Number(biggest.net) } : null,
    collected: Number(paid[0]?.sum ?? 0),
    remindersSent: sent[0].n,
    remindersPaid: paidOnReminded[0].n,
    overdueLeft: { count: overdueRows.length, amount: overdueRows.reduce((s, r) => s + r.owed, 0) },
    rateChange: change && Math.abs(change.pct) >= 0.05 ? change : null,
    pricesTouched: touched[0].n,
  };
}

// The last whole week in sentences, against where the month stands today.
export async function weeklyFinanceSummary(today: string) {
  const monday = addDays(weekStart(today), -7);
  const [week, { status }] = await Promise.all([weeklyFinanceStats(monday), runningMonth(today)]);
  return { from: monday, to: addDays(monday, 6), sentences: weeklyFinanceSentences(week, status), week };
}

const weeklyKind = "finans_haftalik";

// Monday morning, from the daily cron: the week's sentences to the active admins who hold the Finans paneli.
export async function queueWeeklyFinanceSummary(now = new Date()) {
  const today = istanbulDate(now);
  const monday = weekStart(today);
  if (today !== monday || (await sentSince(weeklyKind, istanbulTimeOn(monday)))) return [];
  const recipients = (
    await db
      .selectDistinct({ email: user.email })
      .from(user)
      .innerJoin(userRole, and(eq(userRole.userId, user.id), eq(userRole.role, "admin")))
      .innerJoin(userPanel, and(eq(userPanel.userId, user.id), eq(userPanel.panel, "finans")))
      .where(isNull(user.deactivatedAt))
  )
    .map((r) => r.email)
    .sort();
  const s = await weeklyFinanceSummary(today);
  const subject = `Haftanın finans özeti: ${s.from.slice(8, 10)}.${s.from.slice(5, 7)} – ${s.to.slice(8, 10)}.${s.to.slice(5, 7)}`;
  const body = [...s.sentences, "", `Finans: ${appUrl()}/finans`].join("\n");
  await db.insert(notification).values(
    recipients.length ? { createdAt: now, kind: weeklyKind, subject, body, recipients } : { createdAt: now, kind: weeklyKind, subject, body, recipients: [], status: "failed", lastError: "Alıcı yok: Finans paneli olan etkin yönetici bulunmuyor." },
  );
  return [weeklyKind];
}

// For the home page and tests: how many money cards wait, without building.
export async function openFinanceCardCount() {
  const [row] = await db.select({ n: sql<number>`count(*)::int` }).from(financeCard).where(eq(financeCard.status, "bekliyor"));
  return row.n;
}
