// Code on a computer uses a database on that computer; only the deployed app reaches Neon (issue #195).
export const isLocalDatabase = (url: string) => ["localhost", "127.0.0.1", "[::1]"].includes(new URL(url).hostname);

// Next sets NODE_ENV=production in every build and deployment, so this only stops `next dev` and scripts.
// ALLOW_LIVE_DB=1 is for a person running a one-off script on purpose, typed for that one command.
export function assertLocalDatabase(url: string | undefined, env: Record<string, string | undefined> = process.env) {
  if (!url || env.NODE_ENV === "production" || env.ALLOW_LIVE_DB === "1" || isLocalDatabase(url)) return;
  throw new Error(
    `DATABASE_URL points at ${new URL(url).hostname}, not at this computer. It may be the live database, so nothing was run. ` +
      "Set up a local one: apps/stok/README.md, Local setup.",
  );
}
