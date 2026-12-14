"use client";

import Link from "next/link";
import { EvilAreaChart } from "@/components/evilcharts/charts/recharts-area-chart";
import { EvilRadialChart } from "@/components/evilcharts/charts/recharts-radial-chart";
import { chartColors } from "@/components/panel";
import { tlShort } from "@/lib/finance-calc";

// "1,4 M" / "450 bin": short enough for an axis.
const axis = (v: number) => (v >= 1e6 ? `${(v / 1e6).toLocaleString("tr-TR", { maximumFractionDigits: 1 })} M` : v >= 1e3 ? `${Math.round(v / 1e3)} bin` : String(v));
const short = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];
const tone = (p: number | null) => (p === null ? "var(--muted-foreground)" : p >= 1 ? "var(--color-emerald-500)" : p >= 0.8 ? "var(--color-amber-500)" : "var(--color-red-500)");

// One goal as a half ring: how far the actual is toward it, coloured green / amber / red.
export function GoalGauge({ label, progress, value, note, href }: { label: string; progress: number | null; value: string; note: string; href: string }) {
  const pct = progress === null ? 0 : Math.round(progress * 100);
  return (
    <Link href={href} className="bg-card hover:bg-muted/40 flex flex-col items-center rounded-xl border p-4 transition-colors">
      <span className="text-muted-foreground self-start text-sm">{label}</span>
      <div className="relative h-28 w-full">
        <EvilRadialChart
          className="aspect-auto h-full w-full"
          data={[{ name: "v", value: Math.min(pct, 100) }]}
          nameKey="name"
          config={{ v: { label, colors: { light: [tone(progress)] } } }}
          variant="semi"
          max={100}
          innerRadius="78%"
        >
          <EvilRadialChart.RadialBar dataKey="value" barSize={12} />
        </EvilRadialChart>
        <span className="absolute inset-x-0 bottom-3 text-center text-2xl font-semibold tabular-nums">{progress === null ? "—" : `%${pct}`}</span>
      </div>
      <span className="text-lg font-semibold tabular-nums">{value}</span>
      <span className="text-muted-foreground text-center text-xs">{note}</span>
    </Link>
  );
}

const areaConfig = {
  revenue: { label: "Gerçek", colors: { light: ["var(--chart-2)"] } },
  goal: { label: "Hedef", colors: { light: ["var(--chart-5)"] } },
  lastYear: { label: "Geçen yıl", colors: { light: ["var(--muted-foreground)"] } },
};

// Ciro month by month: the filled area is what happened, the dashed line the goal, the faint one last year.
export function RevenueVsGoal({ rows, through }: { rows: { month: string; revenue: number; revenueGoal: number | null; lastYear: number | null }[]; through: string }) {
  const data = rows.map((r) => ({ month: short[Number(r.month.slice(5)) - 1], revenue: r.month <= through ? r.revenue : null, goal: r.revenueGoal, lastYear: r.lastYear }));
  return (
    <EvilAreaChart config={areaConfig} data={data} className="aspect-auto h-72 w-full" xDataKey="month">
      <EvilAreaChart.Grid vertical={false} />
      <EvilAreaChart.XAxis dataKey="month" />
      <EvilAreaChart.YAxis width={60} tickFormatter={axis} />
      <EvilAreaChart.Legend />
      <EvilAreaChart.Tooltip valueFormatter={tlShort} />
      <EvilAreaChart.Area dataKey="lastYear" variant="solid" strokeVariant="dashed" strokeWidth={1} areaProps={{ dataKey: "lastYear", fill: "none", strokeOpacity: 0.4 }} />
      <EvilAreaChart.Area dataKey="revenue" variant="gradient" strokeVariant="solid" strokeWidth={2} />
      <EvilAreaChart.Area dataKey="goal" variant="solid" strokeVariant="dashed" strokeWidth={2} connectNulls areaProps={{ dataKey: "goal", fill: "none" }} />
    </EvilAreaChart>
  );
}

// Giderler by category: one ring per category, the biggest outside; past five folded into "Diğerleri".
export function ExpenseRadial({ rows }: { rows: { category: string; total: number }[] }) {
  const top = rows.slice(0, 5);
  const rest = rows.slice(5).reduce((s, r) => s + r.total, 0);
  const shown = (rest > 0 ? [...top, { category: "Diğerleri", total: rest }] : top).map((r, i) => ({ ...r, key: `c${i}`, color: i === 5 ? "var(--muted-foreground)" : chartColors[i] }));
  const config = Object.fromEntries(shown.map((r) => [r.key, { label: r.category, colors: { light: [r.color] } }]));
  return (
    <div className="flex flex-col gap-3">
      <EvilRadialChart className="aspect-auto h-60 w-full" data={shown.map((r) => ({ name: r.key, total: Math.round(r.total) })).reverse()} nameKey="name" config={config} innerRadius="25%">
        <EvilRadialChart.Tooltip valueFormatter={tlShort} />
        <EvilRadialChart.RadialBar dataKey="total" barSize={10} />
      </EvilRadialChart>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
        {shown.map((r) => (
          <li key={r.key} className="flex items-center gap-2">
            <span className="size-2 shrink-0 rounded-full" style={{ background: r.color }} />
            <span className="truncate">{r.category}</span>
            <span className="text-muted-foreground ml-auto tabular-nums">{tlShort(r.total)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
