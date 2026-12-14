import Link from "next/link";
import { Landmark } from "lucide-react";
import { DashCard } from "@/components/dash-card";
import { ExpenseRadial, GoalGauge, RevenueVsGoal } from "@/components/goal-charts";
import { monthLabel, tlShort } from "@/lib/finance-calc";
import type { GoalBoard } from "@/lib/goals";
import { progress } from "@/lib/goals-calc";

export const pct = (v: number | null) => (v === null ? "—" : `%${Math.round(v).toLocaleString("tr-TR")}`);
export const signed = (v: number | null) => (v === null ? "—" : `${v >= 0 ? "+" : "−"}%${Math.abs(Math.round(v)).toLocaleString("tr-TR")}`);
export const times = (v: number | null) => (v === null ? "—" : `${v.toLocaleString("tr-TR", { maximumFractionDigits: 2 })}×`);
const goalNote = (goal: string | null, rest = "") => (goal ? `Hedef ${goal}${rest}` : `Hedef girilmemiş${rest}`);

function adviceText(a: NonNullable<GoalBoard["advice"]>) {
  const month = monthLabel(a.month);
  switch (a.kind) {
    case "ode":
      return `${month} cirosu hedefin ${tlShort(a.surplus)} üstünde. ${a.loan.bank} kredisine (yıllık %${a.loan.annualRate}) ${tlShort(a.amount)} erken ödeme, yılda yaklaşık ${tlShort(a.savedPerYear)} faiz kurtarır.`;
    case "bekle":
      return `${month} cirosu hedefin ${tlShort(a.short)} altında; kredileri planına göre ödemeye devam edin.`;
    case "hedef_yok":
      return `Kredi önerisi için ${month} ayına ciro ya da gider karşılama hedefi girin.`;
    case "kredi_yok":
      return "Kredi eklenirse hedefin üstündeki ciroyla hangisinin erken kapatılacağı burada önerilir.";
  }
}

function Advice({ advice }: { advice: GoalBoard["advice"] }) {
  if (!advice) return null;
  const text = adviceText(advice);
  return (
    <Link href="/finans/hedefler" className={`flex items-start gap-3 rounded-xl border p-4 text-sm transition-colors hover:bg-muted/40 ${advice.kind === "ode" ? "border-emerald-500/40 bg-emerald-500/5" : "bg-card"}`}>
      <Landmark className="text-muted-foreground mt-0.5 size-4 shrink-0" />
      <span>{text}</span>
    </Link>
  );
}

// This month against its goals, Ciro over the year, where Giderler go and what to do with a Kredi.
export function GoalOverview({ board }: { board: GoalBoard }) {
  const m = board.rows.find((r) => r.month === board.month)!;
  const t = board.totals;
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <GoalGauge label="Ciro" href="/faturalar" progress={progress(m.revenue, m.revenueGoal)} value={tlShort(m.revenue)} note={goalNote(m.revenueGoal === null ? null : tlShort(m.revenueGoal))} />
        <GoalGauge label="Gider karşılama" href="/finans/giderler" progress={progress(m.coverage, m.coverageGoal)} value={times(m.coverage)} note={goalNote(m.coverageGoal === null ? null : times(m.coverageGoal), " · ciro ÷ gider")} />
        <GoalGauge label="Brüt kâr marjı" href="/finans" progress={progress(m.margin, m.marginGoal)} value={pct(m.margin)} note={goalNote(m.marginGoal === null ? null : pct(m.marginGoal), " · onaylı satış")} />
        <GoalGauge label="Özel trafo" href="/finans/trafo" progress={progress(m.trafo, m.trafoGoal)} value={`${m.trafo.toLocaleString("tr-TR")} adet`} note={goalNote(m.trafoGoal === null ? null : `${m.trafoGoal} adet`)} />
        <GoalGauge label="Bekleyen tahsilat" href="/finans/tahsilat" progress={progress(board.receivables, m.receivablesGoal, "lower")} value={tlShort(board.receivables)} note={goalNote(m.receivablesGoal === null ? null : `en çok ${tlShort(m.receivablesGoal)}`)} />
      </div>
      <Advice advice={board.advice} />
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <DashCard
          className="xl:col-span-2"
          title={`Ciro: gerçek ve hedef · ${board.year}`}
          description={[
            `${monthLabel(board.month)}: geçen aya göre ${signed(m.growth)}${m.growthGoal === null ? "" : ` (hedef ${signed(m.growthGoal)})`}, geçen yılın aynı ayına göre ${signed(m.yoy)}.`,
            `${monthLabel(board.month).split(" ")[0]} sonuna kadar yıl: ${tlShort(t.revenue)}${t.revenueGoalSoFar ? `, hedefin ${pct((t.revenue / t.revenueGoalSoFar) * 100)}'i` : ""}.`,
            board.soFar && `${monthLabel(board.soFar.month).split(" ")[0]} şimdiye kadar ${tlShort(board.soFar.revenue)}.`,
          ]
            .filter(Boolean)
            .join(" ")}
        >
          <RevenueVsGoal rows={board.rows} through={board.month} />
        </DashCard>
        <DashCard title={`Giderler · ${board.year}`} description={`${tlShort(board.byCategory.reduce((s, c) => s + c.total, 0))} KDV hariç, kategoriye göre`}>
          {board.byCategory.length ? <ExpenseRadial rows={board.byCategory} /> : <p className="text-muted-foreground text-sm">Bu yıl gider yok.</p>}
        </DashCard>
      </div>
    </div>
  );
}
