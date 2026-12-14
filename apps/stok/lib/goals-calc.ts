// Hedefler: each month's actuals against its goals, the year's totals and the Kredi hint. Pure, so tests import it directly.
import { addMonths } from "./time";

export type Goal = { revenue: number | null; coverage: number | null; growth: number | null; margin: number | null; receivables: number | null; trafoUnits: number | null };
// Ciro is every issued invoice (ADR-0010); Brüt kâr and trafo come from confirmed ones only.
export type MonthFacts = { revenue: number; expenses: number; gross: number; costedSales: number; trafo: number };
export type Loan = { id: string; bank: string; balance: number; annualRate: number };

const none: MonthFacts = { revenue: 0, expenses: 0, gross: 0, costedSales: 0, trafo: 0 };
const change = (now: number, before: number | undefined) => (before ? (now / before - 1) * 100 : null);

export const monthsOf = (year: string) => Array.from({ length: 12 }, (_, i) => `${year}-${String(i + 1).padStart(2, "0")}`);

export function goalRows(year: string, facts: Map<string, MonthFacts>, goals: Map<string, Goal>) {
  return monthsOf(year).map((month) => {
    const f = facts.get(month) ?? none;
    const g = goals.get(month);
    const lastYear = facts.get(`${Number(year) - 1}${month.slice(4)}`)?.revenue;
    return {
      month,
      revenue: f.revenue,
      revenueGoal: g?.revenue ?? null,
      lastYear: lastYear ?? null,
      expenses: f.expenses,
      coverage: f.expenses ? f.revenue / f.expenses : null,
      coverageGoal: g?.coverage ?? null,
      growth: change(f.revenue, facts.get(addMonths(month, -1))?.revenue),
      growthGoal: g?.growth ?? null,
      yoy: change(f.revenue, lastYear),
      margin: f.costedSales ? (f.gross / f.costedSales) * 100 : null,
      marginGoal: g?.margin ?? null,
      trafo: f.trafo,
      trafoGoal: g?.trafoUnits ?? null,
      receivablesGoal: g?.receivables ?? null,
    };
  });
}
export type GoalRow = ReturnType<typeof goalRows>[number];

// The year so far (through `month`) and in full; a goal adds up only over the months that have one.
export function yearTotals(rows: GoalRow[], month: string) {
  const sum = (list: GoalRow[], pick: (r: GoalRow) => number | null) => list.reduce((s, r) => s + (pick(r) ?? 0), 0);
  const soFar = rows.filter((r) => r.month <= month);
  const revenue = sum(soFar, (r) => r.revenue);
  const expenses = sum(soFar, (r) => r.expenses);
  return {
    revenue,
    revenueGoalSoFar: sum(soFar, (r) => r.revenueGoal),
    revenueGoal: sum(rows, (r) => r.revenueGoal),
    lastYear: sum(soFar, (r) => r.lastYear),
    expenses,
    coverage: expenses ? revenue / expenses : null,
    trafo: sum(soFar, (r) => r.trafo),
    trafoGoal: sum(rows, (r) => r.trafoGoal),
  };
}

// "Yılı doldur": Ocak gets `revenue`, each later month `growth` % more; the other goals repeat.
export function fillYear(year: string, g: Goal) {
  return monthsOf(year).map((month, i) => ({
    month,
    ...g,
    revenue: g.revenue === null ? null : Math.round(g.revenue * (1 + (g.growth ?? 0) / 100) ** i),
  }));
}

// How far an actual is toward its goal, 0–1+; for `lower` (Tahsilat), staying under the goal is 1.
export function progress(actual: number | null, goal: number | null, better: "higher" | "lower" = "higher") {
  if (actual === null || !goal) return null;
  if (better === "lower") return actual <= goal ? 1 : goal / actual;
  return actual / goal;
}

// The chat's rule: when a month's Ciro beats what is normal, the extra can pay off the dearest Kredi early.
// Normal is the Ciro goal, or Gider × the karşılama goal when only that is set.
export function loanAdvice(loans: Loan[], row: GoalRow) {
  const normal = row.revenueGoal ?? (row.coverageGoal ? row.expenses * row.coverageGoal : null);
  if (!loans.length) return { kind: "kredi_yok" as const };
  if (normal === null) return { kind: "hedef_yok" as const };
  const surplus = row.revenue - normal;
  if (surplus <= 0) return { kind: "bekle" as const, short: -surplus };
  const loan = loans.toSorted((a, b) => b.annualRate - a.annualRate)[0];
  const amount = Math.min(surplus, loan.balance);
  return { kind: "ode" as const, loan, amount, surplus, savedPerYear: (amount * loan.annualRate) / 100 };
}
