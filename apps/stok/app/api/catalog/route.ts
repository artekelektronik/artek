import { getPublicCatalog } from "@/lib/catalog";

// Public, read-only catalog for the Vitrin (ADR-0002); CDN caches 1 hour, stale up to a day.
// Keep it well above 5 minutes: Neon sleeps only after 5 minutes without a query, and awake hours are what it bills.
export async function GET() {
  return Response.json(await getPublicCatalog(), {
    headers: {
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      "Access-Control-Allow-Origin": "*",
    },
  });
}
