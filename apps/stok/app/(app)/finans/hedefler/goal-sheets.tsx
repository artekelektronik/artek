"use client";

import { useRouter } from "next/navigation";
import { parseAsString, useQueryState } from "nuqs";
import { useForm, useFormContext } from "react-hook-form";
import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import type { z } from "zod";
import { CalendarRange, Landmark } from "lucide-react";
import { Button } from "@artek/ui/components/button";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@artek/ui/components/form";
import { Input } from "@artek/ui/components/input";
import { FormSheet, SheetActions } from "@/components/form-sheet";
import { toastResult } from "@/components/form-status";
import type { ActionState } from "@/lib/action-result";
import { displayDecimal } from "@/lib/decimal";
import { monthLabel } from "@/lib/finance-calc";
import { goalInput, loanInput, yearGoalInput } from "@/lib/goal-input";
import { defaultGoal } from "@/lib/goals-calc";
import { closeLoanAction, fillGoalYearAction, saveGoalAction, saveLoanAction } from "./actions";

export type StoredGoal = { month: string; revenue: string | null; coverage: string | null; growth: string | null; margin: string | null; receivables: string | null; trafoUnits: number | null };
export type StoredLoan = { id: string; bank: string; description: string; balance: string; annualRate: string; monthlyPayment: string; endsOn: string | null; closedAt: Date | null };

export const useOpenGoal = () => useQueryState("hedef", parseAsString);
export const useOpenLoan = () => useQueryState("kredi", parseAsString);
// Stored decimals read "1500.00"; Trafo adedi is a plain integer.
const shown = (v: string | number | null | undefined) => (v === null || v === undefined ? "" : typeof v === "number" ? String(v) : displayDecimal(v));

// A number field of the surrounding <Form>.
function Field({ name, label, note, suffix }: { name: string; label: string; note?: string; suffix?: string }) {
  const { control } = useFormContext();
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <FormControl>
            <div className="flex items-center gap-2">
              <Input {...field} inputMode="decimal" className="tabular-nums" />
              {suffix && <span className="text-muted-foreground text-sm">{suffix}</span>}
            </div>
          </FormControl>
          {note && <FormDescription>{note}</FormDescription>}
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

function GoalFields() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field name="revenue" label="Ciro hedefi" suffix="TL" note="KDV hariç, kesilen faturalar; iade düşülmez." />
      <Field name="growth" label="Aylık büyüme" suffix="%" note="Bir önceki aya göre." />
      <Field name="coverage" label="Gider karşılama" suffix="×" note="Ciro ÷ gider; örneğin 1,5: 800 bin gidere 1,2 milyon ciro." />
      <Field name="margin" label="Brüt kâr marjı" suffix="%" note="Onaylı satışlarda." />
      <Field name="receivables" label="Bekleyen tahsilat en çok" suffix="TL" />
      <Field name="trafoUnits" label="Özel trafo" suffix="adet" note="Ayda satılan, malzemeden yapılan trafo." />
    </div>
  );
}

function Actions({ onCancel, pending, disabled, label = "Kaydet" }: { onCancel: () => void; pending: boolean; disabled: boolean; label?: string }) {
  return (
    <SheetActions>
      <Button type="button" variant="outline" onClick={onCancel}>
        Vazgeç
      </Button>
      <Button type="submit" disabled={pending || disabled}>
        {pending ? "Kaydediliyor…" : label}
      </Button>
    </SheetActions>
  );
}

// ?hedef=2026-03 edits a month; ?hedef=yil fills the whole year.
export function GoalSheet({ year, goals, canEdit }: { year: string; goals: (StoredGoal | null)[]; canEdit: boolean }) {
  const [opened, setOpened] = useOpenGoal();
  const close = () => setOpened(null);
  const month = opened && /^\d{4}-\d{2}$/.test(opened) ? opened : null;
  return (
    <FormSheet
      open={Boolean(month) || opened === "yil"}
      onOpenChange={(next) => !next && close()}
      title={month ? `${monthLabel(month)} hedefleri` : `${year} yılını doldur`}
      description={month ? "Boş bırakılan alan o ay için hedef yok demektir." : "Aynı hedefler on iki aya birden yazılır; önceden girilenlerin üstüne yazar. Sonra her ay ayrı değiştirilebilir."}
    >
      {month && <MonthForm key={month} month={month} goal={goals.find((g) => g?.month === month) ?? null} canEdit={canEdit} onDone={close} />}
      {opened === "yil" && <YearForm year={year} first={goals[0]} canEdit={canEdit} onDone={close} />}
    </FormSheet>
  );
}

function useSubmit<T>(save: (values: T) => Promise<ActionState>, message: string, onDone: () => void) {
  const router = useRouter();
  return async (values: T) => {
    if (!toastResult(await save(values), message)) return;
    onDone();
    router.refresh();
  };
}

function MonthForm({ month, goal, canEdit, onDone }: { month: string; goal: StoredGoal | null; canEdit: boolean; onDone: () => void }) {
  const form = useForm<z.input<typeof goalInput>, unknown, z.output<typeof goalInput>>({
    resolver: standardSchemaResolver(goalInput),
    defaultValues: { month, revenue: shown(goal?.revenue), coverage: shown(goal?.coverage), growth: shown(goal?.growth), margin: shown(goal?.margin), receivables: shown(goal?.receivables), trafoUnits: shown(goal?.trafoUnits) },
    disabled: !canEdit,
  });
  const submit = useSubmit(saveGoalAction, "Hedefler kaydedildi.", onDone);
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(() => submit(form.getValues()))} className="flex min-h-full flex-col gap-5">
        <GoalFields />
        <Actions onCancel={onDone} pending={form.formState.isSubmitting} disabled={!canEdit} />
      </form>
    </Form>
  );
}

function YearForm({ year, first, canEdit, onDone }: { year: string; first: StoredGoal | null | undefined; canEdit: boolean; onDone: () => void }) {
  const form = useForm<z.input<typeof yearGoalInput>, unknown, z.output<typeof yearGoalInput>>({
    resolver: standardSchemaResolver(yearGoalInput),
    defaultValues: first
      ? { year, revenue: shown(first.revenue), coverage: shown(first.coverage), growth: shown(first.growth), margin: shown(first.margin), receivables: shown(first.receivables), trafoUnits: shown(first.trafoUnits) }
      : { year, ...Object.fromEntries(Object.entries(defaultGoal).map(([k, v]) => [k, v === null ? "" : String(v).replace(".", ",")])) },
    disabled: !canEdit,
  });
  const submit = useSubmit(fillGoalYearAction, `${year} hedefleri yazıldı.`, onDone);
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(() => submit(form.getValues()))} className="flex min-h-full flex-col gap-5">
        <GoalFields />
        <Actions onCancel={onDone} pending={form.formState.isSubmitting} disabled={!canEdit} label="Yılı doldur" />
      </form>
    </Form>
  );
}

// ?kredi=yeni adds one; ?kredi=<id> edits it or marks it paid off.
export function LoanSheet({ loans, canEdit }: { loans: StoredLoan[]; canEdit: boolean }) {
  const [opened, setOpened] = useOpenLoan();
  const loan = loans.find((l) => l.id === opened);
  const close = () => setOpened(null);
  return (
    <FormSheet open={opened === "yeni" || Boolean(loan)} onOpenChange={(next) => !next && close()} title={loan ? `${loan.bank} kredisi` : "Kredi ekle"} description="Kalan anaparayı ödedikçe güncelleyin; hedeflerin üstündeki ciro en yüksek faizli krediye önerilir.">
      {(opened === "yeni" || loan) && <LoanForm key={loan?.id ?? "yeni"} loan={loan} canEdit={canEdit && !loan?.closedAt} onDone={close} />}
    </FormSheet>
  );
}

function LoanForm({ loan, canEdit, onDone }: { loan?: StoredLoan; canEdit: boolean; onDone: () => void }) {
  const form = useForm<z.input<typeof loanInput>, unknown, z.output<typeof loanInput>>({
    resolver: standardSchemaResolver(loanInput),
    defaultValues: { bank: loan?.bank ?? "", description: loan?.description ?? "", balance: shown(loan?.balance), annualRate: shown(loan?.annualRate), monthlyPayment: shown(loan?.monthlyPayment), endsOn: loan?.endsOn ?? "" },
    disabled: !canEdit,
  });
  const submit = useSubmit((values: z.input<typeof loanInput>) => saveLoanAction(loan?.id ?? null, values), loan ? "Kredi güncellendi." : "Kredi eklendi.", onDone);
  const paidOff = useSubmit(() => closeLoanAction(loan!.id), "Kredi kapandı olarak işaretlendi.", onDone);
  const text = (name: "bank" | "description" | "endsOn", label: string, type = "text") => (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <FormControl>
            <Input {...field} type={type} />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(() => submit(form.getValues()))} className="flex min-h-full flex-col gap-5">
        <div className="grid gap-4 sm:grid-cols-2">
          {text("bank", "Banka")}
          {text("description", "Açıklama (isteğe bağlı)")}
          <Field name="balance" label="Kalan anapara" suffix="TL" />
          <Field name="annualRate" label="Yıllık faiz" suffix="%" />
          <Field name="monthlyPayment" label="Aylık taksit" suffix="TL" />
          {text("endsOn", "Son taksit (isteğe bağlı)", "date")}
        </div>
        {loan && canEdit && (
          <Button type="button" variant="outline" className="self-start" onClick={() => paidOff(undefined)}>
            Kapandı olarak işaretle
          </Button>
        )}
        <Actions onCancel={onDone} pending={form.formState.isSubmitting} disabled={!canEdit} />
      </form>
    </Form>
  );
}

export function GoalButtons() {
  const [, openGoal] = useOpenGoal();
  const [, openLoan] = useOpenLoan();
  return (
    <>
      <Button variant="outline" onClick={() => openLoan("yeni")}>
        <Landmark /> Kredi ekle
      </Button>
      <Button onClick={() => openGoal("yil")}>
        <CalendarRange /> Yılı doldur
      </Button>
    </>
  );
}

export function OpenGoal({ month, children }: { month: string; children: React.ReactNode }) {
  const [, open] = useOpenGoal();
  return (
    <button type="button" onClick={() => open(month)} className="text-left underline-offset-4 hover:underline">
      {children}
    </button>
  );
}

export function OpenLoan({ id, children }: { id: string; children: React.ReactNode }) {
  const [, open] = useOpenLoan();
  return (
    <button type="button" onClick={() => open(id)} className="text-left font-medium underline-offset-4 hover:underline">
      {children}
    </button>
  );
}
