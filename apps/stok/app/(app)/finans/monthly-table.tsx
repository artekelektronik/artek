"use client";

import { useState } from "react";
import { TriangleAlert } from "lucide-react";
import { Button } from "@artek/ui/components/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@artek/ui/components/card";
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@artek/ui/components/table";
import { cn } from "@artek/ui/lib/utils";
import { monthLabel, share } from "@/lib/finance-calc";
import { moneyIn } from "@/lib/period";

type Row = { sales: number; gross: number; costedSales: number; expenses: number; net: number };
type Month = Row & { month: string; incomplete: boolean; salesOnly: boolean };

// Satış → Brüt kâr → Giderler → Net, newest month first, with the period's total under it. The months from before
// costs were tracked are folded into one line, and show their sales alone when opened.
export function MonthlyTable({ months, usd, note }: { months: Month[]; usd: boolean; note: string }) {
  const { short } = moneyIn(usd);
  const [showEarlier, setShowEarlier] = useState(false);
  const tracked = months.filter((m) => !m.salesOnly);
  const earlier = months.filter((m) => m.salesOnly);
  const sum = (list: Row[], k: keyof Row) => list.reduce((t, m) => t + m[k], 0);
  const total: Row = { sales: sum(months, "sales"), gross: sum(tracked, "gross"), costedSales: sum(tracked, "costedSales"), expenses: sum(tracked, "expenses"), net: sum(tracked, "net") };
  const dash = <TableCell className="text-muted-foreground text-right">—</TableCell>;
  const cells = (r: Row, salesOnly = false) => (
    <>
      <TableCell className="text-right tabular-nums">{short(r.sales)}</TableCell>
      {salesOnly ? (
        <>
          {dash}
          {dash}
          {dash}
          {dash}
        </>
      ) : (
        <>
          <TableCell className={cn("text-right tabular-nums", r.gross < 0 && "text-destructive")}>{short(r.gross)}</TableCell>
          <TableCell className="text-muted-foreground text-right tabular-nums">{share(r.gross, r.costedSales)}</TableCell>
          <TableCell className="text-right tabular-nums">{short(r.expenses)}</TableCell>
          <TableCell className={cn("text-right font-medium tabular-nums", r.net < 0 && "text-destructive")}>{short(r.net)}</TableCell>
        </>
      )}
    </>
  );
  const earliest = earlier[0]?.month;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Aylık tablo</CardTitle>
        <CardDescription>
          {note} Kategoriler için Giderler’e bakın.
          {earlier.length > 0 && ` ${monthLabel(earlier[earlier.length - 1].month)} ve öncesi için gider ve maliyet girilmedi; o aylarda yalnızca satış gösterilir.`}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Ay</TableHead>
              <TableHead className="text-right">Satış</TableHead>
              <TableHead className="text-right">Brüt kâr</TableHead>
              <TableHead className="text-right">Oran</TableHead>
              <TableHead className="text-right">Giderler</TableHead>
              <TableHead className="text-right">Net</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {tracked.toReversed().map((m) => (
              <TableRow key={m.month}>
                <TableCell>
                  <span className="flex items-center gap-1.5">
                    {monthLabel(m.month)}
                    {m.incomplete && (
                      <span title="Maliyeti bilinmeyen satış var">
                        <TriangleAlert className="size-3.5 text-amber-600" />
                      </span>
                    )}
                  </span>
                </TableCell>
                {cells(m)}
              </TableRow>
            ))}
            {earlier.length > 0 && (
              <TableRow className="text-muted-foreground">
                <TableCell>
                  <Button type="button" variant="link" size="sm" className="text-muted-foreground h-auto p-0 text-sm" onClick={() => setShowEarlier((v) => !v)}>
                    {showEarlier ? "Önceki ayları gizle" : `Önceki ${earlier.length} ay (${monthLabel(earliest)} – ${monthLabel(earlier[earlier.length - 1].month)})`}
                  </Button>
                </TableCell>
                {cells({ ...total, sales: sum(earlier, "sales") }, true)}
              </TableRow>
            )}
            {showEarlier &&
              earlier.toReversed().map((m) => (
                <TableRow key={m.month} className="text-muted-foreground">
                  <TableCell className="pl-6">{monthLabel(m.month)}</TableCell>
                  {cells(m, true)}
                </TableRow>
              ))}
          </TableBody>
          <TableFooter>
            <TableRow>
              <TableCell>Toplam</TableCell>
              {cells(total)}
            </TableRow>
          </TableFooter>
        </Table>
      </CardContent>
    </Card>
  );
}
