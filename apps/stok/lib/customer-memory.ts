import { and, eq, isNull, ne, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "../db";
import { customer, customerNote, deckCard, invoice, notification, user, userPanel, userRole } from "../db/schema";
import { recordChanges } from "./customer-changes";
import { parseInput, UserError } from "./errors";
import { countedInvoice, loadSalesSummary } from "./finance";
import { shortName } from "./finance-calc";
import { appUrl, sentSince } from "./finance-reminders";
import { requirePermission } from "./guard";
import { can } from "./permissions";
import { addDays, istanbulDate, istanbulTimeOn } from "./time";
import { dealForCustomers } from "./sales-deck";
import {
  gapKeys,
  gapQuestions,
  gapsOf,
  halOf,
  hals,
  known,
  ledeSentence,
  monthReturns,
  pickQuestion,
  story,
  suggestion,
  type Gap,
  type Hal,
  type State,
} from "./customer-memory-calc";

// Müşteriler as a memory (ADR-0013): the server works out each firm's state from invoices, notes and the deck, tells
// its story, and asks one small question a day to fill what we don't know. Nothing leaves without a person.

export type MemoryRow = {
  id: string;
  name: string;
  short: string;
  hal: Hal;
  state: State;
  story: string;
  gaps: Gap[];
  known: boolean;
  sales: number;
  topProduct: string;
  gapAskedOn: string | null;
};

// Everything the page shows, in one read. `cached: false` in tests, where the Next cache isn't running.
export async function getCustomerMemory(headers: Headers, { now = new Date(), cached = true } = {}) {
  const actor = await requirePermission(headers, "crm.view");
  const finance = can(actor, "finance.view");
  const today = istanbulDate(now);
  const month = today.slice(0, 7);
  const [summary, days, notes, openCards, talks] = await Promise.all([
    loadSalesSummary({ cached }),
    db
      .selectDistinct({ customerId: invoice.customerId, day: invoice.issuedOn })
      .from(invoice)
      .where(and(countedInvoice, ne(invoice.type, "IADE"))),
    // The newest note of each firm.
    db.execute<{ customer_id: string; body: string; created_at: Date }>(
      sql`select distinct on (customer_id) customer_id, body, created_at from customer_note order by customer_id, created_at desc`,
    ),
    db.selectDistinct({ customerId: deckCard.customerId }).from(deckCard).where(eq(deckCard.status, "bekliyor")),
    // The newest card that was sent or called, per firm.
    db.execute<{ customer_id: string; title: string; decided_at: Date }>(
      sql`select distinct on (customer_id) customer_id, title, decided_at from deck_card where status in ('gonderildi', 'arandi') and customer_id is not null order by customer_id, decided_at desc`,
    ),
  ]);
  const daysOf = new Map<string, string[]>();
  for (const d of days) if (d.customerId) daysOf.set(d.customerId, [...(daysOf.get(d.customerId) ?? []), d.day]);
  const busy = new Set(openCards.map((c) => c.customerId));
  const lastTalk = new Map<string, { on: string; text: string }>();
  for (const n of notes.rows) lastTalk.set(n.customer_id, { on: istanbulDate(new Date(n.created_at)), text: n.body });
  for (const t of talks.rows) {
    const on = istanbulDate(new Date(t.decided_at));
    const have = lastTalk.get(t.customer_id);
    if (!have || have.on < on) lastTalk.set(t.customer_id, { on, text: `${t.title} (desteden)` });
  }

  const live = summary.customerRows.filter((c) => !c.archivedAt);
  const rows: MemoryRow[] = live.map((c) => {
    const stats = summary.byCustomer.get(c.id);
    const facts = { days: daysOf.get(c.id) ?? [], status: c.status, nextFollowUpOn: c.nextFollowUpOn, openCard: busy.has(c.id) };
    const state = halOf(facts, today);
    const talk = lastTalk.get(c.id) ?? null;
    const gaps = gapsOf(c, talk?.on ?? null, state.hal);
    return {
      id: c.id,
      name: c.name,
      short: shortName(c.name),
      hal: state.hal,
      state,
      story: story({ ...facts, city: c.city, topProduct: stats?.topProduct ?? "", groups: stats?.groups ?? [], sales: finance ? (stats?.sales ?? 0) : null, lastTalk: talk }, state, today),
      gaps,
      known: known(gaps),
      sales: stats?.sales ?? 0,
      topProduct: stats?.topProduct ?? "",
      gapAskedOn: c.gapAskedOn,
    };
  });
  const counts = Object.fromEntries(hals.map((h) => [h, rows.filter((r) => r.hal === h).length])) as Record<Hal, number>;
  const results = monthReturns(
    live.map((c) => ({ id: c.id, name: shortName(c.name), days: daysOf.get(c.id) ?? [] })),
    month,
  );
  const lastReturn = results.returned.toSorted((a, b) => b.on.localeCompare(a.on))[0] ?? null;
  const boughtThisYear = live.filter((c) => (daysOf.get(c.id) ?? []).some((d) => d.startsWith(today.slice(0, 4)))).length;
  const question = pickQuestion(rows, today);
  const quiet = rows.filter((r) => r.gaps.some((g) => g.key === "neden"));
  const reasons = new Map<string, number>();
  for (const r of quiet) {
    const reason = r.gaps.find((g) => g.key === "neden")!.value ?? "Bilinmiyor";
    reasons.set(reason, (reasons.get(reason) ?? 0) + 1);
  }
  return {
    today,
    finance,
    canEdit: can(actor, "crm.edit"),
    rows,
    counts,
    lede: ledeSentence(counts, boughtThisYear, lastReturn),
    suggestion: suggestion(rows.map((r) => ({ id: r.id, name: r.short, hal: r.hal, topProduct: r.topProduct }))),
    question: question ? { customerId: question.row.id, name: question.row.short, hal: question.row.hal, gap: question.gap, text: gapQuestions[question.gap.key] } : null,
    month: { ...results, label: month },
    memory: { known: rows.filter((r) => r.known).length, total: rows.length, missing: gapKeys.filter((k) => k !== "neden").map((k) => ({ key: k, count: rows.filter((r) => r.gaps.some((g) => g.key === k && !g.ok)).length })) },
    left: { count: quiet.length, reasons: [...reasons.entries()].map(([reason, count]) => ({ reason, count })).sort((a, b) => b.count - a.count) },
  };
}
export type CustomerMemory = Awaited<ReturnType<typeof getCustomerMemory>>;

const answerInput = z.object({
  customerId: z.uuid(),
  gap: z.enum(gapKeys),
  value: z.string().trim().max(500),
});

// One answer fills one gap: the person, what they make, the last talk (becomes a note) or why they left.
// An empty answer is "Bilmiyorum": the firm rests a month before it is asked again.
export async function answerGap(headers: Headers, input: z.input<typeof answerInput>) {
  const actor = await requirePermission(headers, "crm.edit");
  const { customerId, gap, value } = parseInput(answerInput, input);
  const [before] = await db.select().from(customer).where(eq(customer.id, customerId));
  if (!before) throw new UserError("Müşteri bulunamadı.");
  const today = istanbulDate(new Date());
  await db.transaction(async (tx) => {
    if (!value) {
      await tx.update(customer).set({ gapAskedOn: today, updatedAt: new Date() }).where(eq(customer.id, customerId));
      return;
    }
    if (gap === "konusma") {
      await tx.insert(customerNote).values({ customerId, userId: actor.userId, body: value });
    } else {
      const set = gap === "muhatap" ? { contactName: value } : gap === "uretim" ? { about: value } : { leftReason: value };
      await tx.update(customer).set({ ...set, gapAskedOn: today, updatedAt: new Date() }).where(eq(customer.id, customerId));
      if (gap === "uretim") await recordChanges(tx, customerId, { about: before.about }, { about: value }, { source: "elle", userId: actor.userId });
    }
  });
}

// "Desteye ekle": the chosen firms get a Geri kazan card in today's deck; the text is written there, sent from there.
export async function addToDeck(headers: Headers, customerIds: string[]) {
  return dealForCustomers(headers, customerIds);
}

const gapKind = "musteri_bosluk";

// Friday morning, from the daily cron: the open gaps of the firms that matter most, to the admins with the Müşteri paneli,
// so a question nobody answered on the screen still reaches someone.
export async function queueGapQuestions(now = new Date()) {
  const today = istanbulDate(now);
  if (new Date(`${today}T12:00:00Z`).getUTCDay() !== 5 || (await sentSince(gapKind, istanbulTimeOn(addDays(today, -6))))) return [];
  const [summary, days, admins] = await Promise.all([
    loadSalesSummary(),
    db.selectDistinct({ customerId: invoice.customerId, day: invoice.issuedOn }).from(invoice).where(and(countedInvoice, ne(invoice.type, "IADE"))),
    db
      .selectDistinct({ email: user.email })
      .from(user)
      .innerJoin(userRole, and(eq(userRole.userId, user.id), eq(userRole.role, "admin")))
      .innerJoin(userPanel, and(eq(userPanel.userId, user.id), eq(userPanel.panel, "musteri")))
      .where(isNull(user.deactivatedAt)),
  ]);
  const daysOf = new Map<string, string[]>();
  for (const d of days) if (d.customerId) daysOf.set(d.customerId, [...(daysOf.get(d.customerId) ?? []), d.day]);
  const open = summary.customerRows
    .filter((c) => !c.archivedAt)
    .map((c) => {
      const state = halOf({ days: daysOf.get(c.id) ?? [], status: c.status, nextFollowUpOn: c.nextFollowUpOn, openCard: false }, today);
      const gaps = gapsOf(c, null, state.hal).filter((g) => !g.ok && g.key !== "konusma");
      return { name: shortName(c.name), hal: state.hal, sales: summary.byCustomer.get(c.id)?.sales ?? 0, gaps };
    })
    .filter((c) => c.gaps.length)
    .sort((a, b) => (a.hal === "soguyor" ? 0 : 1) - (b.hal === "soguyor" ? 0 : 1) || b.sales - a.sales)
    .slice(0, 10);
  if (!open.length) return [];
  const recipients = admins.map((r) => r.email).sort();
  const body = [
    "Bu firmalar hakkında bilmediklerimiz. Cevabı bilen, Müşteriler sayfasındaki kartta bir tıkla yazabilir:",
    "",
    ...open.map((c) => `• ${c.name}: ${c.gaps.map((g) => gapQuestions[g.key]).join(" ")}`),
    "",
    `Müşteriler: ${appUrl()}/musteriler`,
  ].join("\n");
  await db.insert(notification).values(
    recipients.length
      ? { createdAt: now, kind: gapKind, subject: `Müşteri hafızası: ${open.length} firmada boşluk var`, body, recipients }
      : { createdAt: now, kind: gapKind, subject: `Müşteri hafızası: ${open.length} firmada boşluk var`, body, recipients: [], status: "failed", lastError: "Alıcı yok: Müşteri paneli olan etkin yönetici bulunmuyor." },
  );
  return [gapKind];
}
