// Says which git branch and which database this folder works with. Connects to nothing and prints no credentials.
// Usage: pnpm --filter stok db:where
import { execFileSync } from "node:child_process";
import { isLocalDatabase } from "../db/local-only";

const describe = (url: string | undefined) => {
  if (!url) return "not set";
  const { hostname, pathname } = new URL(url);
  return `${isLocalDatabase(url) ? "local" : "REMOTE, treat as live"} · ${hostname}${pathname}`;
};

console.log(`Git branch:                 ${execFileSync("git", ["branch", "--show-current"], { encoding: "utf8" }).trim() || "(detached)"}`);
for (const name of ["DATABASE_URL", "DATABASE_URL_UNPOOLED", "TEST_DATABASE_URL", "LIVE_READONLY_DATABASE_URL"]) {
  console.log(`${`${name}:`.padEnd(28)}${describe(process.env[name])}`);
}
