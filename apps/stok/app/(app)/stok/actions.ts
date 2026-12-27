"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { runAction, type ActionState } from "@/lib/action-result";
import { addToPurchaseList, approveTransfer, closeRadar, findFirms, laterStockCard, lowerDeadPrice, markOrdered, markRead, refreshCardProduct, removeFromPurchaseList, reopenStockCard, skipStockCard } from "@/lib/stok-deck";
import { productUsers } from "@/lib/stok-deck-users";
import type { SkipReason } from "@/lib/stok-deck-calc";

function done(state: ActionState) {
  revalidatePath("/stok");
  revalidatePath("/stok/alim-listesi");
  revalidatePath("/transfer");
  return state;
}

export async function addToListAction(input: { id: string; quantity: string }): Promise<ActionState> {
  return done(await runAction(async () => addToPurchaseList(await headers(), input)));
}

export async function approveTransferAction(input: { id: string; quantity: string }): Promise<ActionState> {
  return done(await runAction(async () => approveTransfer(await headers(), input)));
}

// Firma bul: the card closes and the caller is sent to Ürün fırsatları for this product.
export async function findFirmsAction(id: string): Promise<ActionState> {
  let href = "";
  const state = await runAction(async () => {
    href = await findFirms(await headers(), id);
  });
  return done(state.saved ? { ...state, message: href } : state);
}

export async function lowerPriceAction(input: { id: string; price: string }): Promise<ActionState> {
  return done(await runAction(async () => lowerDeadPrice(await headers(), input)));
}

export async function closeRadarAction(input: { id: string; on?: string }): Promise<ActionState> {
  return done(await runAction(async () => closeRadar(await headers(), input)));
}

export async function markReadAction(id: string): Promise<ActionState> {
  return done(await runAction(async () => markRead(await headers(), id)));
}

export async function laterStockCardAction(id: string): Promise<ActionState> {
  return done(await runAction(async () => laterStockCard(await headers(), id)));
}

export async function skipStockCardAction(id: string, reason: SkipReason): Promise<ActionState> {
  return done(await runAction(async () => skipStockCard(await headers(), { id, reason })));
}

// Geri al: the card opens again; what it wrote elsewhere is undone where safe, and what stayed is said.
export async function reopenStockCardAction(id: string): Promise<ActionState> {
  let kept: string[] = [];
  const state = await runAction(async () => {
    kept = await reopenStockCard(await headers(), id);
  });
  return done(state.saved ? { ...state, message: ["Kart geri geldi.", ...kept].join(" ") } : state);
}

// After Ürünü düzenle on a card: the card reads the product again.
export async function refreshCardAction(id: string): Promise<ActionState> {
  return done(await runAction(async () => refreshCardProduct(await headers(), id)));
}

// Kimler kullandı: read when the sheet opens.
export async function productUsersAction(productId: string) {
  return productUsers(await headers(), productId);
}

export async function markOrderedAction(id: string): Promise<ActionState> {
  return done(await runAction(async () => markOrdered(await headers(), id)));
}

export async function removeListItemAction(id: string): Promise<ActionState> {
  return done(await runAction(async () => removeFromPurchaseList(await headers(), id)));
}
