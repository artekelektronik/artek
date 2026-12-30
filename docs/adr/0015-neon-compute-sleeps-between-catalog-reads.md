# The Neon compute gets to sleep: the public catalog is read hourly, and its size is capped

On 30 December 2026 the stok app's Neon database ran out of the Free plan's 100 CU-hours for the month and every page that touched it answered an empty 500. The plan was moved to Launch (usage-based, $0,106 per CU-hour) the same day, which opened the site again but turned the same usage into a bill, and the Launch default lets the compute grow to 8 CU, where the Free plan stopped at 2.

Neon's console showed where the hours went. Over the last day the compute (0,25 to 8 CU, scale to zero after five minutes) was marked inactive for about two hours in twenty-four, and the rest of the time it was up, including the night, when the rows and CPU charts were flat. The connection chart showed it suspending and waking again every few minutes. Something touched the database at least every five minutes, so the five-minute scale-to-zero timer never ran out: 22 hours a day at the smallest size is 5,5 CU-hours a day, about 165 a month, before any real work or any scaling up.

That something is the public catalog. ferritnuve.com reads `stok.ferritnuve.com/api/catalog` for its product, blog and contact pages and for its own `/api/products`, with Next's data cache set to revalidate every 300 seconds, and the stok side let the CDN keep the answer for 300 seconds too. Any visit to the site, a crawler at night included, refreshed the catalog within five minutes, and each refresh past the CDN was one query that bought the compute five more minutes.

From now on both caches hold for an hour: the site revalidates the catalog every 3600 seconds and the stok CDN keeps it for 3600 seconds, stale for a day while it refreshes. A product changed in stok reaches the site within two hours at the latest instead of ten minutes; products change rarely, and a site redeploy still refreshes it at once. In the Neon console the compute's maximum is to be set to 1 CU (Edit compute on the main branch): the app's heaviest reads are the Stok and Finans decks, which run in well under a second at 0,25 CU, and an 8 CU ceiling only lets a burst cost thirty-two times the idle rate. Scale to zero stays at five minutes, the shortest the Launch plan allows.

## Considered Options

- **Disabling scale to zero**: rejected; it is the hours that cost, and a compute that never sleeps is 180 CU-hours a month at the smallest size.
- **Purging the stok CDN when a product changes, so the cache could hold for a day**: not now; it needs cache tags on the route and a purge call from every product write. If an hour proves too slow for the owners, this is the next step.
- **Moving the daily crons closer together**: the three crons (05:00, 05:20 and 06:00 UTC) keep the compute up for about an hour and a quarter a day, around 0,3 CU-hours; not worth reshaping the radar for.

## Consequences

With the site asking hourly, the compute can sleep about 55 minutes of every hour nobody is using the app, so the night and the weekend cost roughly a twelfth of what they did; the working day is still paid for by the people using the app, as it should be. The expected total is under 60 CU-hours a month at 0,25 CU, down from over 165, which is inside the old Free quota and about $6 on Launch; the 1 CU cap bounds what a heavy query can add. Neon's Monitoring page (Postgres Metrics, Last day) is where to check: the inactive bands should now cover most of the night. Any new reader of `/api/catalog` must cache for at least an hour too, or it brings the wake-ups back.
