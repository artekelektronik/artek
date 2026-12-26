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
