import { drizzle } from "drizzle-orm/node-postgres";
import { assertLocalDatabase } from "./local-only";
import * as schema from "./schema";

// The pool connects lazily, so importing this during `next build` needs no database.
// Tests delete data, so under the test runner only a database named *test*, never the live DATABASE_URL from .env.local.
const url = process.env.NODE_TEST_CONTEXT ? (process.env.TEST_DATABASE_URL ?? "postgres://no-test-database.invalid/test") : process.env.DATABASE_URL!;
if (process.env.NODE_TEST_CONTEXT && !new URL(url).pathname.includes("test")) throw new Error(`TEST_DATABASE_URL must name a test database: ${new URL(url).pathname}`);
if (!process.env.NODE_TEST_CONTEXT) assertLocalDatabase(url);
export const db = drizzle(url, { schema });

export type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];
