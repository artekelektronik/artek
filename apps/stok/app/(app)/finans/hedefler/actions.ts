"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { runAction, type ActionState } from "@/lib/action-result";
import type { GoalInput, LoanInput, YearGoalInput } from "@/lib/goal-input";
import { closeLoan, fillGoalYear, saveGoal, saveLoan } from "@/lib/goals";

function done(state: ActionState) {
  revalidatePath("/finans/hedefler");
  revalidatePath("/");
  return state;
}

export async function saveGoalAction(input: GoalInput) {
  return done(await runAction(async () => saveGoal(await headers(), input)));
}

export async function fillGoalYearAction(input: YearGoalInput) {
  return done(await runAction(async () => fillGoalYear(await headers(), input)));
}

export async function saveLoanAction(id: string | null, input: LoanInput) {
  return done(await runAction(async () => saveLoan(await headers(), id, input)));
}

export async function closeLoanAction(id: string) {
  return done(await runAction(async () => closeLoan(await headers(), id)));
}
