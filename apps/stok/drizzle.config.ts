import { existsSync } from "node:fs";
import { defineConfig } from "drizzle-kit";
import { isLocalDatabase } from "./db/local-only";

// Read before .env.local, so a pulled env file can't pretend to be Vercel.
const productionBuild = process.env.VERCEL_ENV === "production";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");

// Migrations need a direct connection; Neon's pooled DATABASE_URL goes through PgBouncer.
const url = process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL!;
// `generate` only writes files. Everything else (migrate, push, drop…) changes a database: a local one, or production's from its Vercel build.
if (!productionBuild && !process.argv.includes("generate") && url && !isLocalDatabase(url)) {
  throw new Error(`Refusing to run drizzle-kit on ${new URL(url).hostname}: only a local database, or production from its Vercel build.`);
}

export default defineConfig({
  dialect: "postgresql",
  schema: "./db/schema.ts",
  out: "./drizzle",
  dbCredentials: { url },
});
