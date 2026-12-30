// Runs one SELECT on the live database, for debugging. It can't write: the role must be read-only, or nothing runs.
// Usage: pnpm --filter stok db:read "select count(*) from product"   (needs LIVE_READONLY_DATABASE_URL)
import { Client } from "pg";

export async function readOnlyQuery(url: string, sql: string) {
  const client = new Client({ connectionString: url });
  await client.connect();
  try {
    const { rows: writable } = await client.query(
      `select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
       where n.nspname = 'public' and c.relkind in ('r', 'p') and has_table_privilege(c.oid, 'insert, update, delete, truncate') limit 1`,
    );
    if (writable.length) throw new Error("This role can write. Use a read-only role in LIVE_READONLY_DATABASE_URL; nothing was run.");
    await client.query("begin read only");
    await client.query("set local statement_timeout = '15s'");
    // The extended protocol takes a single statement, so "select 1; delete …" is refused.
    const { rows } = await client.query({ text: sql, queryMode: "extended" } as { text: string });
    return rows as Record<string, unknown>[];
  } finally {
    await client.end();
  }
}

async function main() {
  const url = process.env.LIVE_READONLY_DATABASE_URL;
  const sql = process.argv[2];
  if (!url || !sql) throw new Error('Usage: pnpm --filter stok db:read "select …"   (needs LIVE_READONLY_DATABASE_URL)');
  console.error(`Reading from ${new URL(url).hostname} (read-only)`);
  console.log(JSON.stringify(await readOnlyQuery(url, sql), null, 2));
}

if (require.main === module) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  });
}
