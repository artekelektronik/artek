import assert from "node:assert/strict";
import { before, beforeEach, describe, test } from "node:test";
import { lokasyonIdsByName, openTestDatabase, resetTestDatabase, signedInAs, skipWithoutDatabase } from "./test-database";

// Everything that reaches db is imported inside the tests, after openTestDatabase points it at the test database.
describe("Varsayılan Lokasyon", () => {
  before(async () => {
    if (!skipWithoutDatabase) await openTestDatabase();
  });

  test("goes first; the rest keep their order", async () => {
    const { defaultFirst } = await import("./lokasyon");
    const places = [{ id: "a" }, { id: "b" }, { id: "c" }];
    assert.deepEqual(defaultFirst(places, "b").map((l) => l.id), ["b", "a", "c"]);
    assert.deepEqual(defaultFirst(places, null).map((l) => l.id), ["a", "b", "c"]);
  });

  describe("setting it", { skip: skipWithoutDatabase }, () => {
    let lokasyon: Awaited<ReturnType<typeof lokasyonIdsByName>>;
    beforeEach(async () => {
      await resetTestDatabase();
      lokasyon = await lokasyonIdsByName();
    });

    test("an admin sets it and stock forms start on it", async () => {
      const { setDefaultLokasyon } = await import("./lokasyon");
      const { lokasyonFor } = await import("./pickers");
      const { loadActor } = await import("./guard");
      const admin = await signedInAs(["admin"]);
      await setDefaultLokasyon(admin.headers, lokasyon["Çekmeköy İmalathane"]);
      const places = await lokasyonFor(await loadActor(admin.headers), "stock.out");
      assert.equal(places[0].name, "Çekmeköy İmalathane");
    });

    test("only an admin can set it", async () => {
      const { setDefaultLokasyon } = await import("./lokasyon");
      const someone = await signedInAs(["muhendis"], [lokasyon["Yedek"]]);
      await assert.rejects(setDefaultLokasyon(someone.headers, lokasyon["Yedek"]));
    });
  });
});
