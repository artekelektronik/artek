import { and, count, gte, inArray, sql } from "drizzle-orm";
import { db } from "../db";
import { assistantSuggestion } from "../db/schema";
import { openSuggestion } from "./assistant";
import { loadSalesSummary, shortName } from "./finance";
import { priorities } from "./finance-calc";
import { requirePermission } from "./guard";
import { listLeads } from "./leads";
import { leadStatusLabels } from "./lead-status";
import { listRequests } from "./requests";
import { addDays, istanbulDate, istanbulTimeOn } from "./time";

// Closed Takipler per week: Arandı, E-posta, Yapılamadı (skipped counts as not done).
const closedAs = { yapildi: "call", gonderildi: "email", yapilamadi: "failed", atlandi: "failed" } as const;
export type WeekRow = { week: string; call: number; email: number; failed: number };

// Satış at a glance: what waits today, who to win back, where Adaylar and Talepler stand.
// `cached`: off in tests, where the Next cache isn't running.
export async function getSalesDashboard(headers: Headers, { cached = true } = {}) {
  await requirePermission(headers, "crm.view");
  const today = istanbulDate(new Date());
  const weeksFrom = addDays(today, -7 * 8);
  const week = sql<string>`to_char(date_trunc('week', ${assistantSuggestion.decidedAt} at time zone 'Europe/Istanbul'), 'YYYY-MM-DD')`;
  const [summary, [open], closed, leads, requests] = await Promise.all([
    loadSalesSummary({ cached }),
    db.select({ n: count() }).from(assistantSuggestion).where(openSuggestion(today)),
    db
      .select({ week, status: assistantSuggestion.status, n: count() })
      .from(assistantSuggestion)
      .where(and(inArray(assistantSuggestion.status, Object.keys(closedAs) as (keyof typeof closedAs)[]), gte(assistantSuggestion.decidedAt, istanbulTimeOn(weeksFrom))))
      .groupBy(week, assistantSuggestion.status),
    listLeads(),
    listRequests(),
  ]);

  const rows = new Map(summary.customerRows.map((c) => [c.id, c]));
  const active = summary.customers.filter((c) => !rows.get(c.customerId)?.archivedAt);
  const weeks = new Map<string, WeekRow>();
  for (const r of closed) {
    const w = weeks.get(r.week) ?? { week: r.week, call: 0, email: 0, failed: 0 };
    w[closedAs[r.status as keyof typeof closedAs]] += r.n;
    weeks.set(r.week, w);
  }
  const liveLeads = leads.filter((l) => !l.archivedAt);
  const weekAgo = addDays(today, -7);

  return {
    today,
    openFollowUps: open.n,
    weeks: [...weeks.values()],
    priorities: priorities.map((p) => ({ label: p.label, hint: p.hint, count: active.filter((c) => c.no === p.no).length })),
    winBack: active
      .filter((c) => c.no === 1)
      .slice(0, 5)
      .map((c) => ({ id: c.customerId, name: shortName(rows.get(c.customerId)?.name ?? ""), city: rows.get(c.customerId)?.city ?? "", sales: c.sales, lastOn: c.lastOn, orderDays: c.orderDays })),
    winBackCount: active.filter((c) => c.no === 1).length,
    customerCount: active.length,
    leads: (Object.keys(leadStatusLabels) as (keyof typeof leadStatusLabels)[]).map((s) => ({ status: s, label: leadStatusLabels[s], count: liveLeads.filter((l) => l.status === s).length })),
    newLeads: liveLeads.filter((l) => istanbulDate(l.lastSeenAt) >= weekAgo).length,
    waitingRequests: requests.filter((r) => r.status === "yeni"),
    asOf: summary.asOf,
  };
}
