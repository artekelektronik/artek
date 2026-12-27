import { and, asc, eq, gte, isNotNull, isNull, lte, ne, sql, sum } from "drizzle-orm";
import { db } from "../db";
import { invoice, invoiceLine, loan, monthlyGoal } from "../db/schema";
import { parseInput, UserError } from "./errors";
import { countedInvoice } from "./finance";
import { money } from "./finance-calc";
import { goalInput, loanInput, yearGoalInput, type GoalInput, type LoanInput, type YearGoalInput } from "./goal-input";
import { goalRows, loanAdvice, monthsOf, yearTotals, type Goal, type MonthFacts } from "./goals-calc";
import { financeResults } from "./gross-profit";
import { requirePermission } from "./guard";
import { listCollections } from "./payments";
import { addMonths } from "./time";

const month = (column: typeof invoice.issuedOn) => sql<string>`to_char(${column}, 'YYYY-MM')`;
const num = (v: string | null) => (v === null ? null : Number(v));
const asGoal = (r: typeof monthlyGoal.$inferSelect): Goal => ({
  revenue: num(r.revenue),
  coverage: num(r.coverage),
  growth: num(r.growth),
  margin: num(r.margin),
  receivables: num(r.receivables),
  trafoUnits: r.trafoUnits,
});

// Ciro per month over every issued invoice, iade left out (ADR-0010); `from` a year early for the comparisons.
export async function issuedRevenue(from: string, to: string) {
  return db
    .select({ month: month(invoice.issuedOn), revenue: sum(invoice.netAmount).mapWith(Number) })
    .from(invoice)
    .where(and(isNull(invoice.archivedAt), ne(invoice.type, "IADE"), gte(invoice.issuedOn, from), lte(invoice.issuedOn, to)))
    .groupBy(month(invoice.issuedOn));
}

// Özel trafo built and sold: confirmed lines made from Malzeme.
export async function trafoSold(from: string, to: string) {
  return db
    .select({ month: month(invoice.issuedOn), units: sum(invoiceLine.quantity).mapWith(Number) })
    .from(invoiceLine)
    .innerJoin(invoice, eq(invoice.id, invoiceLine.invoiceId))
    .where(and(countedInvoice, ne(invoice.type, "IADE"), isNotNull(invoiceLine.components), gte(invoice.issuedOn, from), lte(invoice.issuedOn, to)))
    .groupBy(month(invoice.issuedOn));
}

// The last whole month: the running one would be weighed against a whole month's goal.
export const lastWholeMonth = (today: string) => addMonths(today.slice(0, 7), -1);

// Everything Hedefler shows for `month` and its year.
export async function getGoalBoard(headers: Headers, month: string, today: string) {
  await requirePermission(headers, "finance.view");
  const year = month.slice(0, 4);
  const from = `${year}-01-01`;
  const to = `${year}-12-31`;
  const [revenue, trafo, results, goals, loans, sales] = await Promise.all([
    issuedRevenue(`${Number(year) - 1}-01-01`, to),
    trafoSold(from, to),
    financeResults(headers, { from, to, usd: false }),
    db.select().from(monthlyGoal).where(and(gte(monthlyGoal.month, `${year}-01`), lte(monthlyGoal.month, `${year}-12`))),
    listLoans(headers),
    listCollections(headers),
  ]);

  const facts = new Map<string, MonthFacts>();
  const at = (m: string) => facts.get(m) ?? facts.set(m, { revenue: 0, expenses: 0, gross: 0, costedSales: 0, trafo: 0 }).get(m)!;
  for (const r of revenue) at(r.month).revenue = r.revenue;
  for (const r of trafo) at(r.month).trafo = r.units;
  for (const m of results.months) Object.assign(at(m.month), { expenses: m.expenses, gross: m.gross, costedSales: m.costedSales });

  const rows = goalRows(year, facts, new Map(goals.map((g) => [g.month, asGoal(g)])));
  const current = today.slice(0, 7);
  const shown = rows.find((r) => r.month === month)!;
  const open = loans.filter((l) => !l.closedAt);
  return {
    year,
    month,
    // The running month's Ciro so far, when it is in this year and not the one shown.
    soFar: current.slice(0, 4) === year && current !== month ? { month: current, revenue: rows.find((r) => r.month === current)!.revenue } : null,
    rows,
    totals: yearTotals(rows, month),
    byCategory: Object.entries(results.years.find((y) => y.year === year)?.byCategory ?? {})
      .map(([category, total]) => ({ category, total }))
      .sort((a, b) => b.total - a.total),
    receivables: sales.filter((s) => s.state !== "odendi").reduce((t, s) => t + s.owed, 0),
    loans,
    // Only a month that has ended can have beaten its goal.
    advice: month < current ? { month, ...loanAdvice(open.map((l) => ({ id: l.id, bank: l.bank, balance: Number(l.balance), annualRate: Number(l.annualRate) })), shown) } : null,
  };
}
export type GoalBoard = Awaited<ReturnType<typeof getGoalBoard>>;

const goalValues = (g: Goal) => ({
  revenue: g.revenue === null ? null : money(g.revenue),
  coverage: g.coverage === null ? null : String(g.coverage),
  growth: g.growth === null ? null : String(g.growth),
  margin: g.margin === null ? null : String(g.margin),
  receivables: g.receivables === null ? null : money(g.receivables),
  trafoUnits: g.trafoUnits,
});
const parsedGoal = (d: { revenue: string | null; coverage: string | null; growth: string | null; margin: string | null; receivables: string | null; trafoUnits: string | null }): Goal => ({
  revenue: num(d.revenue),
  coverage: num(d.coverage),
  growth: num(d.growth),
  margin: num(d.margin),
  receivables: num(d.receivables),
  trafoUnits: num(d.trafoUnits),
});

async function upsertGoals(userId: string, months: ({ month: string } & Goal)[]) {
  const rows = months.map(({ month, ...g }) => ({ month, ...goalValues(g), updatedBy: userId, updatedAt: new Date() }));
  await db
    .insert(monthlyGoal)
    .values(rows)
    .onConflictDoUpdate({
      target: monthlyGoal.month,
      set: {
        revenue: sql`excluded.revenue`,
        coverage: sql`excluded.coverage`,
        growth: sql`excluded.growth`,
        margin: sql`excluded.margin`,
        receivables: sql`excluded.receivables`,
        trafoUnits: sql`excluded.trafo_units`,
        updatedBy: sql`excluded.updated_by`,
        updatedAt: sql`excluded.updated_at`,
      },
    });
}

export async function saveGoal(headers: Headers, input: GoalInput) {
  const actor = await requirePermission(headers, "finance.edit");
  const data = parseInput(goalInput, input);
  await upsertGoals(actor.userId, [{ month: data.month, ...parsedGoal(data) }]);
}

// Overwrites every month of the year with the filled goals.
export async function fillGoalYear(headers: Headers, input: YearGoalInput) {
  const actor = await requirePermission(headers, "finance.edit");
  const data = parseInput(yearGoalInput, input);
  await upsertGoals(actor.userId, monthsOf(data.year).map((month) => ({ month, ...parsedGoal(data) })));
}

export async function listGoalMonths(headers: Headers, year: string) {
  await requirePermission(headers, "finance.view");
  const rows = await db.select().from(monthlyGoal).where(and(gte(monthlyGoal.month, `${year}-01`), lte(monthlyGoal.month, `${year}-12`)));
  const byMonth = new Map(rows.map((r) => [r.month, r]));
  return monthsOf(year).map((m) => byMonth.get(m) ?? null);
}

export async function listLoans(headers: Headers) {
  await requirePermission(headers, "finance.view");
  return db.select().from(loan).orderBy(asc(loan.closedAt), asc(loan.bank));
}

export async function saveLoan(headers: Headers, id: string | null, input: LoanInput) {
  const actor = await requirePermission(headers, "finance.edit");
  const d = parseInput(loanInput, input);
  const fields = { bank: d.bank, description: d.description, balance: d.balance, annualRate: d.annualRate, monthlyPayment: d.monthlyPayment || "0", endsOn: d.endsOn || null };
  if (!id) return (await db.insert(loan).values({ ...fields, createdBy: actor.userId }).returning({ id: loan.id }))[0];
  const [row] = await db.update(loan).set(fields).where(eq(loan.id, id)).returning({ id: loan.id });
  if (!row) throw new UserError("Kredi bulunamadı.");
  return row;
}

// Paid off: kept for the record, out of the hint.
export async function closeLoan(headers: Headers, id: string) {
  await requirePermission(headers, "finance.edit");
  const [row] = await db.update(loan).set({ closedAt: new Date(), balance: "0" }).where(and(eq(loan.id, id), isNull(loan.closedAt))).returning({ id: loan.id });
  if (!row) throw new UserError("Kredi bulunamadı ya da zaten kapalı.");
}
