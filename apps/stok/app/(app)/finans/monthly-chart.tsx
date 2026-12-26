"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@artek/ui/components/card";
import { EvilBarChart } from "@/components/evilcharts/charts/recharts-bar-chart";
import { amountShort, monthLabel, shortMonthLabel } from "@/lib/finance-calc";
import { moneyIn } from "@/lib/period";
import { addMonths } from "@/lib/time";

type Month = { month: string; sales: number; gross: number; expenses: number; net: number; salesOnly: boolean };

const config = {
  sales: { label: "Satış", colors: { light: ["var(--chart-1)"] } },
  gross: { label: "Brüt kâr", colors: { light: ["var(--chart-2)"] } },
  expenses: { label: "Giderler", colors: { light: ["var(--chart-5)"] } },
  net: { label: "Net", colors: { light: ["var(--chart-3)"] } },
};

// Satış, Brüt kâr, Giderler and Net side by side for the twelve months up to `thisMonth`; a month without
// anything shows as zero. A month from before costs were tracked has its sales only.
export function MonthlyChart({ months, thisMonth, usd }: { months: Month[]; thisMonth: string; usd: boolean }) {
  const money = moneyIn(usd);
  const data = Array.from({ length: 12 }, (_, i) => {
    const month = addMonths(thisMonth, i - 11);
    const m = months.find((r) => r.month === month);
    return { month, sales: Math.round(m?.sales ?? 0), gross: Math.round(m?.gross ?? 0), expenses: Math.round(m?.expenses ?? 0), net: Math.round(m?.net ?? 0) };
  });
  const salesOnly = months.filter((m) => m.salesOnly && m.month >= data[0].month);
  return (
    <Card>
      <CardHeader>
        <CardTitle>Son 12 ay</CardTitle>
        <CardDescription>
          {usd ? "USD" : "TL"}, KDV hariç. Bir seriyi tek başına görmek için adına tıklayın.
          {salesOnly.length > 0 && ` ${monthLabel(salesOnly[salesOnly.length - 1].month)} ve öncesinde yalnızca satış var.`}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <EvilBarChart config={config} data={data} className="aspect-auto h-72 w-full" barRadius={4}>
          <EvilBarChart.Grid vertical={false} />
          <EvilBarChart.XAxis dataKey="month" tickFormatter={shortMonthLabel} />
          <EvilBarChart.YAxis width={56} tickFormatter={amountShort} />
          <EvilBarChart.Legend isClickable />
          <EvilBarChart.Tooltip valueFormatter={money.full} labelFormatter={monthLabel} />
          <EvilBarChart.Bar dataKey="sales" variant="gradient" isClickable enableHoverHighlight />
          <EvilBarChart.Bar dataKey="gross" variant="gradient" isClickable enableHoverHighlight />
          <EvilBarChart.Bar dataKey="expenses" variant="hatched" isClickable enableHoverHighlight />
          <EvilBarChart.Bar dataKey="net" variant="gradient" isClickable enableHoverHighlight />
        </EvilBarChart>
      </CardContent>
    </Card>
  );
}
