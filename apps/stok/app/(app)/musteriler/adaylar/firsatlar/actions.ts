"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { runAction, type ActionState } from "@/lib/action-result";
import { ImportError, parseLines, parseReport, type IntakeRow, type LineRow, type PreviewRow } from "@/lib/opportunity-import";
import {
  approveDraft,
  approvedText,
  blockFirm,
  closeOpportunity,
  commitRows,
  liftRestriction,
  openWorkOfFirm,
  opportunityHistory,
  planFollowUp,
  previewRows,
  recordContact,
  returnToReview,
  saveDraft,
  saveStockNote,
  withdrawApproval,
  type CommitResult,
  type EventView,
} from "@/lib/opportunities";

type Input<F> = F extends (headers: Headers, input: infer I) => unknown ? I : never;
type Saved = ActionState & { version?: number; id?: string };

const here = "/musteriler/adaylar/firsatlar";
function refresh() {
  revalidatePath(here);
  revalidatePath("/musteriler/adaylar");
}

// One wrapper for the writes that return the row's new version.
async function write(work: (h: Headers) => Promise<{ id: string; version: number } | void>): Promise<Saved> {
  let result: { id: string; version: number } | void = undefined;
  const state = await runAction(async () => {
    result = await work(await headers());
  });
  if (state.saved) refresh();
  return { ...state, ...(result ?? {}) };
}

export const saveDraftAction = async (input: Input<typeof saveDraft>) => write((h) => saveDraft(h, input));
export const approveDraftAction = async (input: Input<typeof approveDraft>) => write((h) => approveDraft(h, input));
export const withdrawApprovalAction = async (input: Input<typeof withdrawApproval>) => write((h) => withdrawApproval(h, input));
export const returnToReviewAction = async (input: Input<typeof returnToReview>) => write((h) => returnToReview(h, input));
export const recordContactAction = async (input: Input<typeof recordContact>) => write((h) => recordContact(h, input));
export const planFollowUpAction = async (input: Input<typeof planFollowUp>) => write((h) => planFollowUp(h, input));
export const closeOpportunityAction = async (input: Input<typeof closeOpportunity>) => write((h) => closeOpportunity(h, input));
export const saveStockNoteAction = async (input: Input<typeof saveStockNote>) => write((h) => saveStockNote(h, input));

export async function blockFirmAction(input: Input<typeof blockFirm>): Promise<ActionState & { closed?: number }> {
  let closed: number | undefined;
  const state = await runAction(async () => {
    closed = (await blockFirm(await headers(), input)).closed;
  });
  if (state.saved) refresh();
  return { ...state, closed };
}

export async function liftRestrictionAction(input: Input<typeof liftRestriction>): Promise<ActionState> {
  const state = await runAction(async () => liftRestriction(await headers(), input));
  if (state.saved) refresh();
  return state;
}

// Read-only: the approved text, checked on the server right before the copy.
export async function approvedTextAction(opportunityId: string, draftVersion: number): Promise<ActionState & { subject?: string; body?: string }> {
  let text: { subject: string; body: string } | undefined;
  const state = await runAction(async () => {
    text = await approvedText(await headers(), opportunityId, draftVersion);
  });
  return { ...state, ...text };
}

export async function historyAction(opportunityId: string): Promise<EventView[]> {
  return opportunityHistory(await headers(), opportunityId);
}

export async function openWorkOfFirmAction(leadId: string): Promise<number> {
  return openWorkOfFirm(await headers(), leadId);
}

export type PreviewResult = ActionState & { rows?: PreviewRow[]; report?: string; reportDate?: string | null };

// Reads a report file or pasted lines and says which rows may be saved. Nothing is written or visited.
export async function previewIntakeAction(input: { work: unknown; kind: "rapor" | "satirlar"; text: string }): Promise<PreviewResult> {
  let rows: PreviewRow[] | undefined;
  let report = "Elle eklendi";
  let reportDate: string | null = null;
  const state = await runAction(async () => {
    let intake: (IntakeRow | LineRow)[];
    try {
      if (input.kind === "rapor") {
        const parsed = parseReport(input.text);
        intake = parsed.rows;
        report = parsed.report;
        reportDate = parsed.date;
      } else intake = parseLines(input.text);
    } catch (error) {
      if (error instanceof ImportError) return { error: error.message };
      throw error;
    }
    rows = await previewRows(await headers(), input.work, intake);
  });
  if (!state.saved) return state;
  return { ...state, rows, report, reportDate };
}

export async function commitRowsAction(input: Input<typeof commitRows>): Promise<ActionState & { result?: CommitResult }> {
  let result: CommitResult | undefined;
  const state = await runAction(async () => {
    result = await commitRows(await headers(), input);
  });
  if (state.saved) refresh();
  return { ...state, result };
}
