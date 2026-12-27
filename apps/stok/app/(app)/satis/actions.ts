"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { runAction, type ActionState } from "@/lib/action-result";
import { addShopVisit, calledCard, laterCard, markQuoteOutcome, reopenCard, saveCardText, sendCard, skipCard, type VisitInput } from "@/lib/sales-deck";
import type { CallOutcome, SkipReason } from "@/lib/sales-deck-calc";

function done(state: ActionState) {
  revalidatePath("/satis");
  revalidatePath("/musteriler/talepler");
  revalidatePath("/musteriler");
  return state;
}

// Gönder: marks the card sent; the browser opens the mail app itself.
export async function sendCardAction(input: { id: string; subject: string; body: string }): Promise<ActionState> {
  return done(await runAction(async () => sendCard(await headers(), input)));
}

export async function saveCardTextAction(input: { id: string; subject: string; body: string }): Promise<ActionState> {
  return done(await runAction(async () => saveCardText(await headers(), input)));
}

export async function laterCardAction(id: string): Promise<ActionState> {
  return done(await runAction(async () => laterCard(await headers(), id)));
}

export async function skipCardAction(id: string, reason: SkipReason): Promise<ActionState> {
  return done(await runAction(async () => skipCard(await headers(), { id, reason })));
}

export async function calledCardAction(id: string, outcome: CallOutcome): Promise<ActionState> {
  return done(await runAction(async () => calledCard(await headers(), { id, outcome })));
}

export async function quoteOutcomeAction(id: string, outcome: "siparis" | "olmadi"): Promise<ActionState> {
  return done(await runAction(async () => markQuoteOutcome(await headers(), { id, outcome })));
}

export async function addShopVisitAction(input: VisitInput): Promise<ActionState> {
  return done(await runAction(async () => addShopVisit(await headers(), input)));
}

// Geri al: the card opens again; what it wrote elsewhere is undone where safe, and what stayed is said.
export async function reopenCardAction(id: string): Promise<ActionState> {
  let kept: string[] = [];
  const state = await runAction(async () => {
    kept = await reopenCard(await headers(), id);
  });
  return done(state.saved ? { ...state, message: ["Kart geri geldi.", ...kept].join(" ") } : state);
}
