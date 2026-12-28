import { cronAuthorized } from "@/lib/cron-auth";
import { buildStockDeck } from "@/lib/stok-deck";
import { istanbulDate } from "@/lib/time";

// The Stok deck's radar: web research, one card at a time, within a time budget. Runs before the outbox cron, which
// tops the deck up. Vercel Cron sends Bearer $CRON_SECRET.
export const maxDuration = 300;

export async function GET(request: Request) {
  if (!cronAuthorized(request)) return new Response("Yetkisiz", { status: 401 });
  return Response.json(await buildStockDeck(istanbulDate(new Date()), { radarBudgetMs: 240_000 }));
}
