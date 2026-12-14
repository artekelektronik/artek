import { headers } from "next/headers";
import Link from "next/link";
import { connection } from "next/server";
import { Target } from "lucide-react";
import { OpeningAlert } from "@/components/stock-notes";
import { abilitiesOf, chatHistory } from "@/lib/chat";
import { getDashboard } from "@/lib/dashboard";
import { monthLabel, tlShort } from "@/lib/finance-calc";
import { getGoalBoard, lastWholeMonth } from "@/lib/goals";
import { progress } from "@/lib/goals-calc";
import { loadActor } from "@/lib/guard";
import { can } from "@/lib/permissions";
import { formatIstanbulTime, istanbulDate } from "@/lib/time";
import { AssistantBox, type Message, type Suggestion } from "./_assistant/assistant-box";
import { morningBrief } from "./_assistant/brief";

export const metadata = { title: "Ana sayfa | Artek" };

const toView = (m: Message) => ({ id: m.id, role: m.role, text: m.text, proposals: m.proposals });

// The Ana sayfa is the assistant: ask, or have it fill a Fatura, Proforma or Ürün; last month's Ciro goal as one button.
export default async function HomePage() {
  await connection();
  const requestHeaders = await headers();
  const now = new Date();
  const today = istanbulDate(now);
  const actor = await loadActor(requestHeaders);
  const may = abilitiesOf(actor);
  const month = lastWholeMonth(today);
  const [d, history, brief, goals] = await Promise.all([
    getDashboard(requestHeaders),
    chatHistory(actor.userId, today),
    may.crm ? morningBrief(actor, today) : null,
    can(actor, "finance.view") ? getGoalBoard(requestHeaders, month, today) : null,
  ]);
  const firstName = actor.name.split(" ")[0];
  const ciro = goals?.rows.find((r) => r.month === month);
  const share = ciro ? progress(ciro.revenue, ciro.revenueGoal) : null;

  // What the box can start with: the person's own kind of work first.
  const suggestions: Suggestion[] = [
    ...(may.invoices
      ? [
          { label: "Proforma kes", prompt: "Proforma kes: " },
          { label: "Fatura kes", prompt: "Elle fatura kes: " },
          { label: "PDF fatura yükle", upload: true as const },
        ]
      : []),
    ...(may.products ? [{ label: "Yeni ürün ekle", prompt: "Kataloğa yeni ürün ekle: " }] : []),
    ...(may.crm ? [{ label: "Bu hafta kimi aramalıyım?", prompt: "Bu hafta kimi aramalıyım?" }, { label: "Geri kazanılacak müşteriler", prompt: "Geri kazanılacak müşterileri özetle" }] : []),
    { label: "Stok girişi nereden yapılır?", prompt: "Stok girişi yapmak istiyorum, nereden yaparım?" },
  ];

  return (
    <div className="flex flex-col gap-8 pt-6">
      <div className="mx-auto flex w-full max-w-3xl flex-col items-center gap-3 text-center">
        <h1 className="text-3xl font-semibold tracking-tight">Hoş geldiniz{firstName ? `, ${firstName}` : ""}!</h1>
        <p className="text-muted-foreground text-sm">
          <time dateTime={now.toISOString()}>{formatIstanbulTime(now)}</time> · Asistan kayıtlarımıza bakar; siz onaylamadan hiçbir şeyi kaydetmez.
        </p>
        {ciro && (
          <Link href="/finans/hedefler" className="hover:bg-muted/60 flex items-center gap-2 rounded-full border px-3 py-1 text-sm transition-colors">
            <Target className="text-muted-foreground size-4" aria-hidden />
            <span>
              {monthLabel(month)} ciro {tlShort(ciro.revenue)}
              {share !== null && (
                <span className={share >= 1 ? "text-emerald-600 dark:text-emerald-400" : share >= 0.8 ? "text-amber-600 dark:text-amber-400" : "text-red-600 dark:text-red-400"}> · hedefin %{Math.round(share * 100)}’i</span>
              )}
            </span>
            <span className="text-muted-foreground">Hedefler →</span>
          </Link>
        )}
      </div>

      <OpeningAlert lokasyon={d.lokasyon} />

      <AssistantBox
        suggestions={suggestions}
        brief={brief?.items ?? []}
        canFollowUp={may.crmEdit}
        canUpload={may.invoices}
        today={today}
        initial={history.today.map(toView)}
        earlierDays={history.earlierDays.map((day) => ({ day: day.day, messages: day.messages.map(toView) }))}
        followUps={brief?.followUps ?? {}}
      />
    </div>
  );
}
