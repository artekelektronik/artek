"use client";

import { EvilBarChart } from "@/components/evilcharts/charts/recharts-bar-chart";

const config = {
  call: { label: "Arandı", colors: { light: ["var(--chart-2)"] } },
  email: { label: "E-posta gönderildi", colors: { light: ["var(--chart-1)"] } },
  failed: { label: "Yapılamadı", colors: { light: ["var(--chart-5)"] } },
};

// Takipler closed per week, oldest first.
export function FollowUpChart({ data }: { data: { week: string; call: number; email: number; failed: number }[] }) {
  return (
    <EvilBarChart config={config} data={data} stackType="stacked" className="aspect-auto h-64 w-full" barRadius={4}>
      <EvilBarChart.Grid vertical={false} />
      <EvilBarChart.XAxis dataKey="week" />
      <EvilBarChart.YAxis width={36} allowDecimals={false} />
      <EvilBarChart.Legend isClickable />
      <EvilBarChart.Tooltip />
      <EvilBarChart.Bar dataKey="call" variant="gradient" isClickable enableHoverHighlight />
      <EvilBarChart.Bar dataKey="email" variant="gradient" isClickable enableHoverHighlight />
      <EvilBarChart.Bar dataKey="failed" variant="hatched" isClickable enableHoverHighlight />
    </EvilBarChart>
  );
}
