import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";
import { openTestDatabase, skipWithoutDatabase } from "../lib/test-database";
import { readOnlyQuery } from "./db-read";

describe("db:read", { skip: skipWithoutDatabase }, () => {
  let db: Awaited<ReturnType<typeof openTestDatabase>>;
  const role = "stok_test_readonly";
  const reader = () => Object.assign(new URL(process.env.TEST_DATABASE_URL!), { username: role, password: "test" }).toString();
  const dropRole = `do $$ begin if exists (select from pg_roles where rolname = '${role}') then drop owned by ${role}; drop role ${role}; end if; end $$`;

  before(async () => {
    db = await openTestDatabase();
    await db.execute(dropRole);
    await db.execute(`create role ${role} login password 'test'`);
    await db.execute(`grant select on all tables in schema public to ${role}`);
  });
  after(async () => {
    await db.execute(dropRole);
    await db.$client.end();
  });

  test("a read-only role can select", async () => {
    const [{ n }] = await readOnlyQuery(reader(), "select count(*)::int as n from lokasyon");
    assert.ok(Number(n) > 0);
  });

  test("writes are refused, also behind a select", async () => {
    await assert.rejects(readOnlyQuery(reader(), "delete from lokasyon"));
    await assert.rejects(readOnlyQuery(reader(), "select 1; delete from lokasyon"), /multiple commands/);
  });

  test("a role that can write runs nothing", async () => {
    await assert.rejects(readOnlyQuery(process.env.TEST_DATABASE_URL!, "select 1"), /can write/);
  });
});
