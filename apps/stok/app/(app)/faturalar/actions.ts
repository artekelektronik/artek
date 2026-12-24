"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { runAction, runStockAction, type ActionState } from "@/lib/action-result";
import { archiveInvoice, restoreInvoice } from "@/lib/archive";
import { invoicesChanged } from "@/lib/finance";
import { smartMatchInvoice, type SmartMatch } from "@/lib/invoice-smart-match";
import { attachToProforma, confirmInvoice, correctInvoiceMaterials, createManualInvoice, deleteInvoice, setInvoiceLokasyon, type ConfirmInvoiceInput, type ManualInvoiceInput, type MaterialsCorrection } from "@/lib/invoices";
import type { PaymentInput } from "@/lib/payment-state";
import { addPayment, deletePayment } from "@/lib/payments";

function done(state: ActionState) {
  if (state?.saved) invoicesChanged();
  revalidatePath("/faturalar");
  revalidatePath("/finans");
  revalidatePath("/finans/tahsilat");
  revalidatePath("/musteriler");
  return state;
}

export async function archiveInvoiceAction(id: string, reason: string): Promise<ActionState> {
  return done(await runAction(async () => archiveInvoice(await headers(), { id, reason })));
}

export async function restoreInvoiceAction(id: string): Promise<ActionState> {
  return done(await runAction(async () => restoreInvoice(await headers(), id)));
}

export async function correctMaterialsAction(input: MaterialsCorrection): Promise<ActionState> {
  const state = done(await runStockAction(async () => correctInvoiceMaterials(await headers(), input)));
  revalidatePath("/finans/trafo");
  return state;
}

export async function confirmInvoiceAction(input: ConfirmInvoiceInput): Promise<ActionState> {
  return done(await runStockAction(async () => confirmInvoice(await headers(), input)));
}

export async function setInvoiceLokasyonAction(id: string, lokasyonId: string): Promise<ActionState> {
  return done(await runAction(async () => setInvoiceLokasyon(await headers(), { id, lokasyonId })));
}

export async function deleteInvoiceAction(id: string): Promise<ActionState> {
  return done(await runStockAction(async () => deleteInvoice(await headers(), id)));
}

export async function createManualInvoiceAction(input: ManualInvoiceInput): Promise<ActionState & { id?: string }> {
  let id: string | undefined;
  const state = await runAction(async () => {
    id = await createManualInvoice(await headers(), input);
  });
  return { ...done(state), id };
}

export async function attachToProformaAction(uploadedId: string, proformaId: string): Promise<ActionState> {
  return done(await runAction(async () => attachToProforma(await headers(), uploadedId, proformaId)));
}

export async function addPaymentAction(invoiceId: string, input: PaymentInput): Promise<ActionState> {
  return done(await runAction(async () => addPayment(await headers(), invoiceId, input)));
}

export async function deletePaymentAction(paymentId: string): Promise<ActionState> {
  return done(await runAction(async () => deletePayment(await headers(), paymentId)));
}

// Claude's picks for a waiting invoice's open fields; null when it can't help, so the form just stays as it was.
export async function smartMatchAction(id: string): Promise<SmartMatch | null> {
  try {
    return await smartMatchInvoice(await headers(), id);
  } catch (error) {
    console.error("Fatura eşleştirme:", error);
    return null;
  }
}
