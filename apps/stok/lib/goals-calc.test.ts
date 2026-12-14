import assert from "node:assert/strict";
import { test } from "node:test";
import { defaultGoal, goalRows, loanAdvice, progress, yearTotals, type Goal, type MonthFacts } from "./goals-calc";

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

test("a month nobody set goals for uses the defaults; a goal left empty stays empty", () => {
  const rows = goalRows("2026", new Map([["2026-01", facts(100, 50)], ["2026-02", facts(200, 50)]]), new Map([["2026-01", goal({ revenue: 150 })]]));
  assert.deepEqual([rows[0].byDefault, rows[0].revenueGoal, rows[0].coverageGoal], [false, 150, null]);
  assert.deepEqual([rows[1].byDefault, rows[1].revenueGoal, rows[1].coverageGoal, rows[1].growthGoal], [true, 1_500_000, 1.5, 20]);
  const t = yearTotals(rows, "2026-02");
  assert.deepEqual([t.revenue, t.revenueGoalSoFar, t.revenueGoal, t.expenses, t.coverage], [300, 150 + defaultGoal.revenue!, 150 + 11 * defaultGoal.revenue!, 100, 3]);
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
  assert.equal(loanAdvice(loans, goalRows("2026", new Map(), new Map([["2026-01", goal({})]]))[0]).kind, "hedef_yok", "a month saved with Ciro and karşılama left empty");
  assert.equal(loanAdvice(loans, goalRows("2026", new Map(), new Map())[0]).kind, "bekle", "a month with no goals of its own uses the defaults");
});
