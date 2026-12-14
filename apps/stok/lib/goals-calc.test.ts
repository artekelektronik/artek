import assert from "node:assert/strict";
import { test } from "node:test";
import { fillYear, goalRows, loanAdvice, progress, yearTotals, type Goal, type MonthFacts } from "./goals-calc";

const facts = (revenue: number, expenses = 0, extra: Partial<MonthFacts> = {}): MonthFacts => ({ revenue, expenses, gross: 0, costedSales: 0, trafo: 0, ...extra });
const goal = (g: Partial<Goal>): Goal => ({ revenue: null, coverage: null, growth: null, margin: null, receivables: null, trafoUnits: null, ...g });

test("a month against its goals: karşılama, growth on last month and last year, marj", () => {
  const rows = goalRows(
    "2026",
    new Map([
      ["2025-03", facts(800)],
      ["2026-02", facts(1000)],
      ["2026-03", facts(1200, 800, { gross: 300, costedSales: 1000, trafo: 4 })],
    ]),
    new Map([["2026-03", goal({ revenue: 1500, coverage: 1.5, growth: 20, margin: 30, trafoUnits: 5 })]]),
  );
  assert.equal(rows.length, 12);
  const march = rows[2];
  assert.equal(march.month, "2026-03");
  assert.equal(march.coverage, 1.5);
  assert.equal(Math.round(march.growth!), 20);
  assert.equal(march.yoy, 50);
  assert.equal(march.lastYear, 800);
  assert.equal(march.margin, 30);
  assert.deepEqual([march.revenueGoal, march.coverageGoal, march.trafo, march.trafoGoal], [1500, 1.5, 4, 5]);
  assert.equal(rows[0].growth, null, "no Aralık to compare with");
  assert.equal(rows[0].coverage, null, "no Gider, no ratio");
});

test("the year so far adds goals only over months that have one", () => {
  const rows = goalRows("2026", new Map([["2026-01", facts(100, 50)], ["2026-02", facts(200, 50)]]), new Map([["2026-01", goal({ revenue: 150 })], ["2026-06", goal({ revenue: 400 })]]));
  const t = yearTotals(rows, "2026-02");
  assert.deepEqual([t.revenue, t.revenueGoalSoFar, t.revenueGoal, t.expenses, t.coverage], [300, 150, 550, 100, 3]);
});

test("Yılı doldur grows Ciro every month and repeats the rest", () => {
  const months = fillYear("2027", goal({ revenue: 1000, growth: 10, coverage: 1.5 }));
  assert.equal(months.length, 12);
  assert.deepEqual(months.slice(0, 3).map((m) => [m.month, m.revenue, m.coverage]), [["2027-01", 1000, 1.5], ["2027-02", 1100, 1.5], ["2027-03", 1210, 1.5]]);
  assert.equal(fillYear("2027", goal({ coverage: 2 }))[5].revenue, null);
});

test("progress toward a goal; for Tahsilat staying under it is full", () => {
  assert.equal(progress(75, 100), 0.75);
  assert.equal(progress(5, null), null);
  assert.equal(progress(80, 100, "lower"), 1);
  assert.equal(progress(200, 100, "lower"), 0.5);
});

test("Kredi: the extra over the goal goes to the dearest loan, never more than its balance", () => {
  const [row] = goalRows("2026", new Map([["2026-01", facts(1_500_000, 800_000)]]), new Map([["2026-01", goal({ revenue: 1_300_000 })]]));
  const loans = [
    { id: "a", bank: "Ziraat", balance: 500_000, annualRate: 30 },
    { id: "b", bank: "Garanti", balance: 150_000, annualRate: 45 },
  ];
  const advice = loanAdvice(loans, row);
  assert.equal(advice.kind, "ode");
  if (advice.kind !== "ode") return;
  assert.deepEqual([advice.loan.bank, advice.amount, advice.surplus, advice.savedPerYear], ["Garanti", 150_000, 200_000, 67_500]);

  const [short] = goalRows("2026", new Map([["2026-01", facts(1_000_000, 800_000)]]), new Map([["2026-01", goal({ coverage: 1.5 })]]));
  assert.deepEqual(loanAdvice(loans, short), { kind: "bekle", short: 200_000 }, "normal is Gider × 1,5 without a Ciro goal");
  assert.equal(loanAdvice([], row).kind, "kredi_yok");
  assert.equal(loanAdvice(loans, goalRows("2026", new Map(), new Map())[0]).kind, "hedef_yok");
});
