"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { runAction, type ActionState } from "@/lib/action-result";
import { text } from "@/lib/form-data";
import { createLokasyon, deleteLokasyon, renameLokasyon, setDefaultLokasyon } from "@/lib/lokasyon";

async function run(work: (h: Headers) => Promise<unknown>): Promise<ActionState> {
  const state = await runAction(async () => work(await headers()));
  revalidatePath("/", "layout");
  return state;
}

export const setDefaultLokasyonAction = async (id: string) => run((h) => setDefaultLokasyon(h, id));
export const createLokasyonAction = async (formData: FormData) => run((h) => createLokasyon(h, { name: text(formData, "name") }));
export const renameLokasyonAction = async (id: string, formData: FormData) => run((h) => renameLokasyon(h, id, { name: text(formData, "name") }));
export const deleteLokasyonAction = async (id: string) => run((h) => deleteLokasyon(h, id));
