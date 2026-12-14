"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { runAction, type ActionState } from "@/lib/action-result";
import { setDefaultLokasyon } from "@/lib/lokasyon";

export async function setDefaultLokasyonAction(id: string): Promise<ActionState> {
  const state = await runAction(async () => setDefaultLokasyon(await headers(), id));
  revalidatePath("/", "layout");
  return state;
}
