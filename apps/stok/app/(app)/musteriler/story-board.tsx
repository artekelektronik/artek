"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { Button } from "@artek/ui/components/button";
import { Input } from "@artek/ui/components/input";
import { cn } from "@artek/ui/lib/utils";
import { toastResult } from "@/components/form-status";
import { gapQuestions, halLabels, halWhy, hals, leftReasons, type Gap, type GapKey, type Hal } from "@/lib/customer-memory-calc";
import { answerGapAction } from "./actions";
import { CrmBoard, type CrmRow } from "./crm-board";
import { CustomerSheet } from "./customer-sheet";
import { DeckButton } from "./deck-button";

export type StoryRow = CrmRow & { hal: Hal; story: string; reason: string; idle: number | null; gaps: Gap[] };
export type Question = { customerId: string; name: string; hal: Hal; gap: Gap; text: string } | null;

const halTone: Record<Hal, string> = {
  duzenli: "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300",
  soguyor: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  seyrek: "bg-muted text-muted-foreground",
  aranmali: "bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300",
  almadi: "bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-300",
};

export function HalTag({ hal, children }: { hal: Hal; children?: React.ReactNode }) {
  return <span className={cn("rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap", halTone[hal])}>{children ?? halLabels[hal]}</span>;
}

// Five boxes, one per state; the stories of the chosen state below, each with its gaps and one button. "Liste" is the
// old table with its filters, untouched.
export function StoryBoard({
  rows,
  canEdit,
  today,
  question,
  initialSelected,
  side,
}: {
  rows: StoryRow[];
  canEdit: boolean;
  today: string;
  question: Question;
  initialSelected?: string;
  side: React.ReactNode;
}) {
  const counts = Object.fromEntries(hals.map((h) => [h, rows.filter((r) => r.hal === h).length])) as Record<Hal, number>;
  const [hal, setHal] = useState<Hal>(counts.soguyor ? "soguyor" : counts.aranmali ? "aranmali" : "duzenli");
  const [view, setView] = useState<"hikaye" | "liste">("hikaye");
  const [q, setQ] = useState("");
  const [openId, setOpenId] = useState<string | undefined>(initialSelected);
  const firms = useMemo(() => rows.map((r) => ({ id: r.id, name: r.name })), [rows]);
  const needle = q.trim().toLocaleLowerCase("tr");
  const shown = rows
    .filter((r) => (needle ? [r.name, ...r.formerNames, r.city, r.topProduct, r.gaps.map((g) => g.value ?? "").join(" ")].join(" ").toLocaleLowerCase("tr").includes(needle) : r.hal === hal))
    .sort((a, b) => b.sales - a.sales);

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-2 lg:grid-cols-5">
        {hals.map((h) => {
          const on = hal === h && !needle;
          return (
            <button
              key={h}
              type="button"
              aria-pressed={on}
              onClick={() => {
                setHal(h);
                setQ("");
                setView("hikaye");
              }}
              className={cn("bg-card flex flex-col items-start gap-1 rounded-xl border p-3 text-left", on ? "border-foreground ring-foreground ring-1" : "hover:bg-muted/40")}
            >
              <HalTag hal={h} />
              <span className="text-3xl leading-none font-semibold tracking-tight tabular-nums">{counts[h]}</span>
              <span className="text-muted-foreground text-xs leading-snug">{halWhy[h]}</span>
            </button>
          );
        })}
      </div>
      <p className="text-muted-foreground text-xs">
        Bir kutuya tıkla: o haldeki firmalar aşağıda. Hal her gece faturalardan hesaplanır, etiket değildir; notu ve takip tarihini sen yazarsın.
      </p>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[2fr_1fr]">
        <div className="flex min-w-0 flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Firma, il, ürün ya da kişi ara" aria-label="Müşteri ara" className="max-w-sm flex-1" />
            <div className="inline-flex overflow-hidden rounded-md border text-xs">
              {(["hikaye", "liste"] as const).map((v) => (
                <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)} className={cn("px-3 py-1.5", view === v ? "bg-muted font-medium" : "text-muted-foreground hover:bg-muted/40")}>
                  {v === "hikaye" ? "Hikâye" : "Liste"}
                </button>
              ))}
            </div>
            {view === "hikaye" && (
              <span className="text-muted-foreground text-xs tabular-nums">
                {shown.length} firma{needle ? "" : ` · ${halLabels[hal].toLocaleLowerCase("tr")}`}
              </span>
            )}
          </div>

          {view === "liste" ? (
            <CrmBoard rows={rows} canEdit={canEdit} today={today} initialSelected={initialSelected} />
          ) : (
            <>
              {question && canEdit && <QuestionCard question={question} />}
              {shown.length === 0 ? (
                <p className="text-muted-foreground py-6 text-center text-sm">{needle ? "Bu aramaya uyan firma yok." : "Bu halde firma yok."}</p>
              ) : (
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {shown.map((r) => (
                    <Story key={r.id} r={r} canEdit={canEdit} onOpen={setOpenId} />
                  ))}
                </div>
              )}
              <CustomerSheet customer={rows.find((r) => r.id === openId)} canEdit={canEdit} onClose={() => setOpenId(undefined)} firms={firms} onOpen={setOpenId} />
            </>
          )}
        </div>
        <div className="flex flex-col gap-4">{side}</div>
      </div>
    </div>
  );
}

// One firm: its state, two or three sentences, what we don't know yet, and one button.
function Story({ r, canEdit, onOpen }: { r: StoryRow; canEdit: boolean; onOpen: (id: string) => void }) {
  const [asking, setAsking] = useState<GapKey | null>(null);
  const tag = r.hal === "soguyor" && r.idle !== null ? `${halLabels.soguyor} · ${r.idle} gün` : halLabels[r.hal];
  return (
    <section className="bg-card flex flex-col gap-2 rounded-xl border p-4">
      <div className="flex items-start justify-between gap-2">
        <button type="button" className="text-left text-base font-semibold hover:underline" onClick={() => onOpen(r.id)}>
          {r.short}
        </button>
        <HalTag hal={r.hal}>{tag}</HalTag>
      </div>
      <p className="text-sm leading-relaxed">{r.story}</p>
      <div className="flex flex-wrap gap-1.5">
        {r.gaps.map((g) => (
          <button
            key={g.key}
            type="button"
            title={g.ok ? (g.value ?? undefined) : gapQuestions[g.key]}
            disabled={!canEdit && !g.ok}
            onClick={() => (g.ok ? onOpen(r.id) : setAsking(asking === g.key ? null : g.key))}
            className={cn(
              "rounded-full border px-2 py-0.5 text-xs",
              g.ok ? "border-green-300 text-green-700 dark:border-green-900 dark:text-green-400" : "text-muted-foreground border-dashed hover:border-foreground",
            )}
          >
            {g.ok ? "✓ " : <span className="text-amber-600 dark:text-amber-400">? </span>}
            {g.label}
          </button>
        ))}
      </div>
      {asking && <GapForm customerId={r.id} gap={asking} onDone={() => setAsking(null)} />}
      <div className="flex flex-wrap items-center gap-2 pt-1">
        {canEdit && (r.hal === "soguyor" || r.hal === "seyrek" || r.hal === "duzenli") && <DeckButton ids={[r.id]}>Desteye ekle</DeckButton>}
        {r.hal === "aranmali" && (
          <Button asChild variant="outline" size="sm">
            <Link href={r.reason === "destede kartı var" ? "/satis" : "/musteriler/bugun"}>Destede aç</Link>
          </Button>
        )}
        <Button type="button" variant="outline" size="sm" onClick={() => onOpen(r.id)}>
          Not düş
        </Button>
        <span className="text-muted-foreground ml-auto text-xs">neden: {r.reason}</span>
      </div>
    </section>
  );
}

// The day's one question, at the top: ten seconds to answer, or "Bilmiyorum" and another firm tomorrow.
function QuestionCard({ question }: { question: NonNullable<Question> }) {
  return (
    <section className="rounded-xl border border-amber-300 bg-amber-50 p-4 dark:border-amber-900 dark:bg-amber-950/40">
      <div className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-sm font-semibold text-amber-900 dark:text-amber-200">Bir boşluğu doldur · {question.name}</h2>
        <span className="text-xs text-amber-800/80 dark:text-amber-300/80">günde bir soru; cevapsız kalırsa Cuma e-postayla gider</span>
      </div>
      <GapForm customerId={question.customerId} gap={question.gap.key} question={question.text} />
    </section>
  );
}

// One gap, one answer. "Son konuşma" becomes a note; "Neden bıraktı" offers the usual reasons as chips.
function GapForm({ customerId, gap, question, onDone }: { customerId: string; gap: GapKey; question?: string; onDone?: () => void }) {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [pending, start] = useTransition();
  const send = (v: string) =>
    start(async () => {
      if (toastResult(await answerGapAction(customerId, gap, v), v ? "Kaydedildi, hafıza büyüdü." : "Tamam, bir ay sonra başka bir firma için sorarım.")) {
        setValue("");
        onDone?.();
        router.refresh();
      }
    });
  return (
    <form
      className="flex flex-col gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        if (value.trim()) send(value.trim());
      }}
    >
      <p className="text-sm">{question ?? gapQuestions[gap]}</p>
      <div className="flex flex-wrap gap-2">
        <Input value={value} onChange={(e) => setValue(e.target.value)} placeholder={gap === "muhatap" ? "Ad ya da görev" : gap === "uretim" ? "Ör. UPS üretiyor, nüveyi SMPS'te kullanıyor" : "Bir cümle yeter"} aria-label={gapQuestions[gap]} className="max-w-sm flex-1" />
        <Button type="submit" size="sm" disabled={pending || !value.trim()}>
          Kaydet
        </Button>
        <Button type="button" size="sm" variant="ghost" disabled={pending} onClick={() => send("")}>
          Bilmiyorum
        </Button>
        {onDone && (
          <Button type="button" size="sm" variant="ghost" onClick={onDone}>
            Vazgeç
          </Button>
        )}
      </div>
      {gap === "neden" && (
        <div className="flex flex-wrap gap-1.5">
          {leftReasons.map((reason) => (
            <button key={reason} type="button" disabled={pending} onClick={() => send(reason)} className="hover:border-foreground rounded-full border px-2 py-0.5 text-xs">
              {reason}
            </button>
          ))}
        </div>
      )}
    </form>
  );
}
