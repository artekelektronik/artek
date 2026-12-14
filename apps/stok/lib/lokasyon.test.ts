import assert from "node:assert/strict";
import { before, beforeEach, describe, test } from "node:test";
import { loadActor } from "./guard";
import { createLokasyon, defaultFirst, deleteLokasyon, listLokasyon, renameLokasyon, setDefaultLokasyon } from "./lokasyon";
import { lokasyonFor } from "./pickers";
import { lokasyonIdsByName, openTestDatabase, resetTestDatabase, signedInAs, skipWithoutDatabase } from "./test-database";

describe("Varsayılan Lokasyon", () => {
  before(async () => {
    if (!skipWithoutDatabase) await openTestDatabase();
  });

  test("goes first; the rest keep their order", async () => {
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
      const admin = await signedInAs(["admin"]);
      await setDefaultLokasyon(admin.headers, lokasyon["Çekmeköy İmalathane"]);
      const places = await lokasyonFor(await loadActor(admin.headers), "stock.out");
      assert.equal(places[0].name, "Çekmeköy İmalathane");
    });

    test("an admin adds one; it starts unopened, and a name can't repeat", async () => {
      const { db } = await import("../db");
      const { lokasyon: table } = await import("../db/schema");
      const { eq } = await import("drizzle-orm");
      const admin = await signedInAs(["admin"]);
      const { id } = await createLokasyon(admin.headers, { name: "  Ankara Depo " });
      try {
        const [row] = await db.select().from(table).where(eq(table.id, id));
        assert.deepEqual({ name: row.name, openedAt: row.openedAt }, { name: "Ankara Depo", openedAt: null });
        await assert.rejects(createLokasyon(admin.headers, { name: "Ankara Depo" }), /zaten var/);
        const someone = await signedInAs(["muhendis"]);
        await assert.rejects(createLokasyon(someone.headers, { name: "Başka" }));
        assert.equal((await listLokasyon()).length, 4);
      } finally {
        await db.delete(table).where(eq(table.id, id)); // resetTestDatabase keeps lokasyon
      }
    });

    test("an admin renames one; only an unused, unopened, non-default one can be deleted", async () => {
      const { db } = await import("../db");
      const { lokasyon: table } = await import("../db/schema");
      const { eq, inArray } = await import("drizzle-orm");
      const admin = await signedInAs(["admin"]);
      const { id } = await createLokasyon(admin.headers, { name: "Ankara Depo" });
      const { id: used } = await createLokasyon(admin.headers, { name: "İzmir Depo" });
      try {
        await renameLokasyon(admin.headers, id, { name: "Ankara Mağaza" });
        assert.ok((await listLokasyon()).some((l) => l.name === "Ankara Mağaza"));
        await assert.rejects(renameLokasyon(admin.headers, id, { name: "Yedek" }), /zaten var/);

        await signedInAs(["depo_sorumlusu"], [used]); // a user's permission points at it
        await assert.rejects(deleteLokasyon(admin.headers, used), /bağlı kayıtlar/);
        await assert.rejects(deleteLokasyon(admin.headers, lokasyon["Çekmeköy İmalathane"]), /silinemez/);
        await setDefaultLokasyon(admin.headers, id);
        await assert.rejects(deleteLokasyon(admin.headers, id), /Varsayılan/);
        await setDefaultLokasyon(admin.headers, lokasyon["Yedek"]);
        const someone = await signedInAs(["muhendis"]);
        await assert.rejects(deleteLokasyon(someone.headers, id));

        await deleteLokasyon(admin.headers, id);
        assert.ok(!(await listLokasyon()).some((l) => l.id === id));
      } finally {
        const { userLokasyon } = await import("../db/schema");
        await db.delete(userLokasyon).where(eq(userLokasyon.lokasyonId, used));
        await db.delete(table).where(inArray(table.id, [id, used]));
      }
    });

    test("only an admin can set it", async () => {
      const someone = await signedInAs(["muhendis"], [lokasyon["Yedek"]]);
      await assert.rejects(setDefaultLokasyon(someone.headers, lokasyon["Yedek"]));
    });
  });
});
