import { queueActivityReports } from "@/lib/activity-report";
import { cronAuthorized } from "@/lib/cron-auth";
import { queueGapQuestions } from "@/lib/customer-memory";
import { fillRecurringExpenses } from "@/lib/expenses";
import { buildFinanceDeck, queueWeeklyFinanceSummary } from "@/lib/finance-deck";
import { queueFinanceReminders } from "@/lib/finance-reminders";
import { processOutbox } from "@/lib/outbox";
import { buildDeck, queueWeeklySalesSummary } from "@/lib/sales-deck";
import { queueWeeklyStockOutReport } from "@/lib/stock-out-report";
import { buildStockDeck } from "@/lib/stok-deck";
import { istanbulDate } from "@/lib/time";

// Daily jobs, then send the outbox. Vercel Cron sends Bearer $CRON_SECRET.
export async function GET(request: Request) {
  if (!cronAuthorized(request)) return new Response("Yetkisiz", { status: 401 });
  await fillRecurringExpenses(istanbulDate(new Date()));
  await buildDeck(istanbulDate(new Date())); // the Satış deck is ready before anyone opens it
  const stockDeck = await buildStockDeck(istanbulDate(new Date()), { radar: true }); // the Stok deck too, with the day's radar finding
  await buildFinanceDeck(istanbulDate(new Date())); // and the Finans deck
  const queued = [...(await queueFinanceReminders()), ...(await queueWeeklyStockOutReport()), ...(await queueWeeklySalesSummary()), ...(await queueWeeklyFinanceSummary()), ...(await queueGapQuestions()), ...(await queueActivityReports())];
  const processed = await processOutbox();
  return Response.json({ queued, processed, stockDeck });
}
