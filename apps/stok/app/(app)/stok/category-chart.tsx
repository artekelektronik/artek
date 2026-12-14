"use client";

import { EvilBarChart } from "@/components/evilcharts/charts/recharts-bar-chart";

const colors = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];

// Adet in stock per category, one stacked colour per Lokasyon. `rows[n].quantities` follow `lokasyon`'s order.
export function CategoryChart({ lokasyon, rows }: { lokasyon: string[]; rows: { category: string; quantities: number[] }[] }) {
  const config = Object.fromEntries(lokasyon.map((name, i) => [`l${i}`, { label: name, colors: { light: [colors[i % colors.length]] } }]));
  const data: Record<string, string | number>[] = rows.map((r) => ({ category: r.category, ...Object.fromEntries(r.quantities.map((q, i) => [`l${i}`, q])) }));
  return (
    <EvilBarChart config={config} data={data} layout="horizontal" stackType="stacked" className="aspect-auto h-80 w-full" barRadius={4}>
      <EvilBarChart.Grid horizontal={false} />
      <EvilBarChart.XAxis tickFormatter={(v: number) => v.toLocaleString("tr-TR")} />
      <EvilBarChart.YAxis dataKey="category" width={150} />
      <EvilBarChart.Legend isClickable />
      <EvilBarChart.Tooltip valueFormatter={(v) => `${v.toLocaleString("tr-TR")} adet`} />
      {lokasyon.map((name, i) => (
        <EvilBarChart.Bar key={name} dataKey={`l${i}`} variant="gradient" isClickable enableHoverHighlight />
      ))}
    </EvilBarChart>
  );
}
