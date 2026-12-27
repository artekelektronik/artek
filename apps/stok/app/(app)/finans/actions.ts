"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { runAction, type ActionState } from "@/lib/action-result";
import { costsTrackedFrom } from "@/lib/finance-calc";
import { invoicesChanged } from "@/lib/finance";
import { confirmOldDrafts } from "@/lib/invoices";

// One batch of the drafts from before costs were tracked; `more` asks the screen to call again.
export async function confirmOldDraftsAction(): Promise<ActionState & { confirmed?: number; more?: boolean }> {
  let batch = { confirmed: 0, more: false };
  const state = await runAction(async () => {
    batch = await confirmOldDrafts(await headers(), `${costsTrackedFrom}-01`);
  });
  if (!state.saved) return state;
  invoicesChanged();
  for (const path of ["/faturalar", "/finans", "/finans/tahsilat", "/finans/kdv", "/musteriler"]) revalidatePath(path);
  return { ...state, ...batch };
}

// ---- Finans destesi: one press per card ----

import { doneFinanceCard, laterFinanceCard, paidFinanceCard, reopenFinanceCard, saveFinanceCardText, saveGoalFromCard, sendFinanceCard, skipFinanceCard, type GoalCardInput } from "@/lib/finance-deck";
import type { FinanceSkipReason } from "@/lib/finance-deck-calc";
import type { PaymentInput } from "@/lib/payment-state";

function deckDone(state: ActionState) {
  for (const path of ["/finans", "/finans/tahsilat", "/finans/hedefler", "/musteriler"]) revalidatePath(path);
  return state;
}

// Gönder: marks the reminder sent; the browser opens the mail app itself.
export async function sendFinanceCardAction(input: { id: string; subject: string; body: string }): Promise<ActionState> {
  return deckDone(await runAction(async () => sendFinanceCard(await headers(), input)));
}

export async function saveFinanceCardTextAction(input: { id: string; subject: string; body: string }): Promise<ActionState> {
  return deckDone(await runAction(async () => saveFinanceCardText(await headers(), input)));
}

export async function laterFinanceCardAction(id: string): Promise<ActionState> {
  return deckDone(await runAction(async () => laterFinanceCard(await headers(), id)));
}

export async function skipFinanceCardAction(id: string, reason: FinanceSkipReason): Promise<ActionState> {
  return deckDone(await runAction(async () => skipFinanceCard(await headers(), { id, reason })));
}

export async function doneFinanceCardAction(id: string): Promise<ActionState> {
  return deckDone(await runAction(async () => doneFinanceCard(await headers(), id)));
}

// Ödendi: the payment goes on the invoice, the card closes.
export async function paidFinanceCardAction(input: { id: string } & PaymentInput): Promise<ActionState> {
  return deckDone(await runAction(async () => paidFinanceCard(await headers(), input)));
}

// Hedefi kaydet: the proposal, as edited, becomes the month's goals.
export async function saveGoalFromCardAction(input: GoalCardInput): Promise<ActionState> {
  return deckDone(await runAction(async () => saveGoalFromCard(await headers(), input)));
}

export async function reopenFinanceCardAction(id: string): Promise<ActionState> {
  return deckDone(await runAction(async () => reopenFinanceCard(await headers(), id)));
}
