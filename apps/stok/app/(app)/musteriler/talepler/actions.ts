"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { runAction, type ActionState } from "@/lib/action-result";
import type { RequestSource } from "@/lib/request-source";
import { addRequest, deleteRequest, setRequestSource, setRequestStatus, type ManualRequestInput } from "@/lib/requests";

function done(state: ActionState) {
  revalidatePath("/musteriler/talepler");
  revalidatePath("/satis");
  return state;
}

export async function setRequestStatusAction(id: string, status: "yeni" | "yanitlandi" | "kapandi"): Promise<ActionState> {
  return done(await runAction(async () => setRequestStatus(await headers(), { id, status })));
}

export async function setRequestSourceAction(id: string, source: RequestSource): Promise<ActionState> {
  return done(await runAction(async () => setRequestSource(await headers(), { id, source })));
}

export async function addRequestAction(input: ManualRequestInput): Promise<ActionState> {
  return done(await runAction(async () => addRequest(await headers(), input)));
}

export async function deleteRequestAction(id: string): Promise<ActionState> {
  return done(await runAction(async () => deleteRequest(await headers(), id)));
}
