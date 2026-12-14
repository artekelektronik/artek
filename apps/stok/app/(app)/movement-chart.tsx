"use client";

import { EvilBarChart } from "@/components/evilcharts/charts/recharts-bar-chart";

const config = {
  in: { label: "Giriş", colors: { light: ["var(--chart-2)"] } },
  out: { label: "Çıkış", colors: { light: ["var(--chart-5)"] } },
};
const short = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];

// The last six months up to `thisMonth`, with empty months as zero.
export function MovementChart({ thisMonth, data }: { thisMonth: string; data: { month: string; in: number; out: number }[] }) {
  const [year, month] = thisMonth.split("-").map(Number);
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(Date.UTC(year, month - 6 + i, 1));
    const row = data.find((r) => r.month === d.toISOString().slice(0, 7));
    return { month: short[d.getUTCMonth()], in: row?.in ?? 0, out: row?.out ?? 0 };
  });
  return (
    <EvilBarChart config={config} data={months} className="aspect-auto h-64 w-full" barRadius={6}>
      <EvilBarChart.Grid vertical={false} />
      <EvilBarChart.XAxis dataKey="month" />
      <EvilBarChart.YAxis width={36} allowDecimals={false} />
      <EvilBarChart.Legend isClickable />
      <EvilBarChart.Tooltip />
      <EvilBarChart.Bar dataKey="in" variant="gradient" isClickable enableHoverHighlight />
      <EvilBarChart.Bar dataKey="out" variant="hatched" isClickable enableHoverHighlight />
    </EvilBarChart>
  );
}
