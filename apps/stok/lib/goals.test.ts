import assert from "node:assert/strict";
import { before, beforeEach, describe, test } from "node:test";
import { openTestDatabase, resetTestDatabase, signedInAs, skipWithoutDatabase } from "./test-database";

describe("Hedefler", { skip: skipWithoutDatabase }, () => {
  let db: Awaited<ReturnType<typeof openTestDatabase>>;
  let schema: typeof import("../db/schema");
  let goals: typeof import("./goals");
  let editor: Awaited<ReturnType<typeof signedInAs>>;

  async function adminWith(finans?: "gorur" | "duzenler") {
    const signed = await signedInAs(["admin"]);
    if (finans) await db.insert(schema.userPanel).values({ userId: signed.user.id, panel: "finans", level: finans });
    return signed;
  }
  let n = 0;
  const sale = (issuedOn: string, net: string, over: Partial<typeof schema.invoice.$inferInsert> = {}) =>
    db.insert(schema.invoice).values({
      number: `AAA${++n}`,
      issuedOn,
      scenario: "TEMELFATURA",
      type: "SATIS",
      buyer: { name: "Alıcı", taxId: "1111111111" },
      netAmount: net,
      totalAmount: String(Number(net) * 1.2),
      uploadedBy: editor.user.id,
      ...over,
    } as typeof schema.invoice.$inferInsert);

  before(async () => {
    db = await openTestDatabase();
    schema = await import("../db/schema");
    goals = await import("./goals");
  });
  beforeEach(async () => {
    await resetTestDatabase();
    editor = await adminWith("duzenler");
  });

  test("Ciro counts issued invoices still in taslak, but not an İade or an archived one", async () => {
    await sale("2026-03-05", "1000");
    await sale("2026-03-20", "500");
    await sale("2026-03-21", "300", { type: "IADE" });
    await sale("2026-03-22", "700", { archivedAt: new Date() });
    await sale("2025-03-10", "1000");
    await db.insert(schema.expense).values({ spentOn: "2026-03-01", category: "Kira", netAmount: "1000", kdvRate: "20", totalAmount: "1200", createdBy: editor.user.id });
    await goals.saveGoal(editor.headers, { month: "2026-03", revenue: "2.000", coverage: "1,5" });

    const board = await goals.getGoalBoard(editor.headers, "2026-03", "2026-04-10");
    const march = board.rows[2];
    assert.deepEqual([march.revenue, march.revenueGoal, march.expenses, march.coverage, march.coverageGoal, march.lastYear, march.yoy], [1500, 2000, 1000, 1.5, 1.5, 1000, 50]);
    assert.equal(board.month, "2026-03");
    assert.deepEqual(board.soFar, { month: "2026-04", revenue: 0 });
    assert.deepEqual([board.rows[0].byDefault, board.rows[0].revenueGoal], [true, 1_500_000], "Ocak has no goals of its own");
    const running = await goals.getGoalBoard(editor.headers, "2026-04", "2026-04-10");
    assert.equal(running.advice, null, "a month still running gets no Kredi hint");
    assert.deepEqual(board.advice, { month: "2026-03", kind: "kredi_yok" });
  });

  test("Yılı doldur writes the same goals to twelve months; a month can be changed alone; empty clears a goal", async () => {
    await goals.fillGoalYear(editor.headers, { year: "2027", revenue: "1000", growth: "10", coverage: "1,5" });
    await goals.saveGoal(editor.headers, { month: "2027-02", revenue: "5000", coverage: "" });
    const months = await goals.listGoalMonths(editor.headers, "2027");
    assert.equal(months.filter(Boolean).length, 12);
    assert.deepEqual(months.slice(0, 3).map((m) => [m!.revenue, m!.coverage]), [["1000.00", "1.50"], ["5000.00", null], ["1000.00", "1.50"]]);
  });

  test("a Kredi gets the extra over the goal, and a closed one drops out", async () => {
    await sale("2026-03-05", "1500000");
    await goals.saveGoal(editor.headers, { month: "2026-03", revenue: "1300000" });
    const { id } = await goals.saveLoan(editor.headers, null, { bank: "Garanti", balance: "150.000", annualRate: "45", monthlyPayment: "10000" });
    await goals.saveLoan(editor.headers, null, { bank: "Ziraat", balance: "500000", annualRate: "30", monthlyPayment: "20000" });

    const advice = (await goals.getGoalBoard(editor.headers, "2026-03", "2026-04-02")).advice;
    assert.equal(advice?.kind, "ode");
    if (advice?.kind === "ode") assert.deepEqual([advice.loan.bank, advice.amount], ["Garanti", 150000]);

    await goals.closeLoan(editor.headers, id);
    const after = (await goals.getGoalBoard(editor.headers, "2026-03", "2026-04-02")).advice;
    if (after?.kind === "ode") assert.deepEqual([after.loan.bank, after.amount], ["Ziraat", 200000]);
    else assert.fail("expected the hint to move to Ziraat");
  });

  test("a viewer reads, only an editor changes; without the Finans paneli nothing", async () => {
    const { Forbidden } = await import("./guard");
    const viewer = await adminWith("gorur");
    await goals.getGoalBoard(viewer.headers, "2026-03", "2026-04-10");
    await assert.rejects(goals.saveGoal(viewer.headers, { month: "2026-03", revenue: "1" }), Forbidden);
    await assert.rejects(goals.saveLoan(viewer.headers, null, { bank: "X", balance: "1", annualRate: "1", monthlyPayment: "1" }), Forbidden);
    const plain = await adminWith();
    await assert.rejects(goals.getGoalBoard(plain.headers, "2026-03", "2026-04-10"), Forbidden);
  });

  test("bad numbers are refused with a message", async () => {
    await assert.rejects(goals.saveGoal(editor.headers, { month: "2026-03", revenue: "çok" }), /Ciro hedefini/);
    await assert.rejects(goals.saveGoal(editor.headers, { month: "2026-03", trafoUnits: "2,5" }), /tam sayı/);
    await assert.rejects(goals.saveLoan(editor.headers, null, { bank: "", balance: "1", annualRate: "1", monthlyPayment: "1" }), /Bankayı/);
  });
});
