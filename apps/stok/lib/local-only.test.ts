import assert from "node:assert/strict";
import { test } from "node:test";
import { assertLocalDatabase } from "../db/local-only";

const live = "postgres://owner:secret@ep-example-pooler.eu-central-1.aws.neon.tech/neondb";

test("code on a computer refuses a database that isn't on it, without printing the password", () => {
  assert.throws(() => assertLocalDatabase(live, { NODE_ENV: "development" }), (error: Error) => /ep-example/.test(error.message) && !/secret/.test(error.message));
  assert.throws(() => assertLocalDatabase(live, {}));
  // A local-looking name inside another host is still not this computer.
  assert.throws(() => assertLocalDatabase("postgres://localhost.example.com/artek_stok", {}));
});

test("a local database, the deployed app and a one-off with ALLOW_LIVE_DB=1 go through", () => {
  assertLocalDatabase("postgres://localhost/artek_stok", {});
  assertLocalDatabase("postgres://postgres@127.0.0.1:5433/artek_stok", {});
  assertLocalDatabase(undefined, {});
  assertLocalDatabase(live, { NODE_ENV: "production" });
  assertLocalDatabase(live, { ALLOW_LIVE_DB: "1" });
});
