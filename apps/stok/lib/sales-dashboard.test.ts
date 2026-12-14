import assert from "node:assert/strict";
import { before, beforeEach, describe, test } from "node:test";
import { getSalesDashboard } from "./sales-dashboard";
import { openTestDatabase, resetTestDatabase, signedInAs, skipWithoutDatabase } from "./test-database";
import { addDays, istanbulDate, weekStart } from "./time";

describe("Satış dashboard", { skip: skipWithoutDatabase }, () => {
  let db: Awaited<ReturnType<typeof openTestDatabase>>;
  let schema: typeof import("../db/schema");
  before(async () => {
    db = await openTestDatabase();
    schema = await import("../db/schema");
  });
  beforeEach(() => resetTestDatabase());

  async function crmUser() {
    const signed = await signedInAs(["admin"]);
    await db.insert(schema.userPanel).values({ userId: signed.user.id, panel: "musteri", level: "gorur" });
    return signed;
  }

  test("counts open and this week's closed Takipler, new Adaylar and waiting Talepler", async () => {
    const user = await crmUser();
    const today = istanbulDate(new Date());
    const [c] = await db.insert(schema.customer).values({ taxId: "1111111111", taxIdType: "VKN", name: "AAA ELEKTRONİK" }).returning();
    const row = (status: "bekliyor" | "yapildi" | "gonderildi" | "atlandi" | "ertelendi", i: number) => ({
      customerId: c.id,
      forDay: addDays(today, -i), // one per customer per day
      kind: "arama" as const,
      reason: "test",
      status,
      decidedAt: status === "bekliyor" ? null : new Date(),
    });
    await db.insert(schema.assistantSuggestion).values((["bekliyor", "yapildi", "gonderildi", "gonderildi", "atlandi", "ertelendi"] as const).map(row));
    await db.insert(schema.lead).values({ name: "BBB", normName: "bbb", status: "yeni" });
    await db.insert(schema.quoteRequest).values([
      { name: "Ali", contact: "ali@ornek.example", message: "fiyat?" },
      { name: "Veli", contact: "veli@ornek.example", message: "stok?", status: "yanitlandi" },
    ]);

    const d = await getSalesDashboard(user.headers, { cached: false });
    assert.equal(d.openFollowUps, 1);
    assert.deepEqual(d.weeks, [{ week: weekStart(today), call: 1, email: 2, failed: 1 }]); // ertelendi isn't closed
    assert.equal(d.newLeads, 1);
    assert.equal(d.leads.find((l) => l.status === "yeni")?.count, 1);
    assert.deepEqual(d.waitingRequests.map((r) => r.name), ["Ali"]);
  });

  test("needs the Müşteri paneli", async () => {
    const someone = await signedInAs(["muhendis"]);
    await assert.rejects(getSalesDashboard(someone.headers, { cached: false }));
  });
});
