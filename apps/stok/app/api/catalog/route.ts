import { getPublicCatalog } from "@/lib/catalog";

// Public, read-only catalog for the Vitrin (ADR-0002); CDN caches an hour, stale up to a day. Every hit past the CDN
// is a query that keeps the Neon compute awake for five more minutes, so the site asks at most hourly (ADR-0015).
export async function GET() {
  return Response.json(await getPublicCatalog(), {
    headers: {
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      "Access-Control-Allow-Origin": "*",
    },
  });
}
