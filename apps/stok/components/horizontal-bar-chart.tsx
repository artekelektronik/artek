"use client";

import { EvilBarChart } from "@/components/evilcharts/charts/recharts-bar-chart";

const colors = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];

// One bar per row, one stacked colour per series; `rows[n].values` follow `series`' order.
export function HorizontalBarChart({ series, rows, unit, className = "h-80" }: { series: string[]; rows: { label: string; values: number[] }[]; unit: string; className?: string }) {
  const config = Object.fromEntries(series.map((name, i) => [`s${i}`, { label: name, colors: { light: [colors[i % colors.length]] } }]));
  const data: Record<string, string | number>[] = rows.map((r) => ({ label: r.label, ...Object.fromEntries(r.values.map((v, i) => [`s${i}`, v])) }));
  return (
    <EvilBarChart config={config} data={data} layout="horizontal" stackType="stacked" className={`aspect-auto w-full ${className}`} barRadius={4}>
      <EvilBarChart.Grid horizontal={false} />
      <EvilBarChart.XAxis allowDecimals={false} tickFormatter={(v: number) => v.toLocaleString("tr-TR")} />
      <EvilBarChart.YAxis dataKey="label" width={150} />
      {series.length > 1 && <EvilBarChart.Legend isClickable />}
      <EvilBarChart.Tooltip valueFormatter={(v) => `${v.toLocaleString("tr-TR")} ${unit}`} />
      {series.map((name, i) => (
        <EvilBarChart.Bar key={name} dataKey={`s${i}`} variant="gradient" isClickable enableHoverHighlight />
      ))}
    </EvilBarChart>
  );
}
