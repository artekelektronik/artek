import { headers } from "next/headers";
import Link from "next/link";
import { connection } from "next/server";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@artek/ui/components/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@artek/ui/components/table";
import { DashCard } from "@/components/dash-card";
import { GoalOverview, pct, signed, times } from "@/components/goal-overview";
import { NoAccess } from "@/components/no-access";
import { PanelShell } from "@/components/panel";
import { monthLabel, tlShort } from "@/lib/finance-calc";
import { getGoalBoard, listGoalMonths } from "@/lib/goals";
import { loadActor } from "@/lib/guard";
import { can } from "@/lib/permissions";
import { istanbulDate } from "@/lib/time";
import { GoalButtons, GoalSheet, LoanSheet, OpenGoal, OpenLoan } from "./goal-sheets";

export const metadata = { title: "Hedefler | Artek" };

// "1,2 milyon TL / 1,5 milyon TL", or the actual alone when there is no goal; red when a finished month fell short.
function Versus({ actual, goal, format, future, running }: { actual: number | null; goal: number | null; format: (v: number | null) => string; future: boolean; running: boolean }) {
  const under = !future && !running && goal !== null && actual !== null && actual < goal;
  return (
    <span className="tabular-nums">
      <span className={under ? "text-destructive" : ""}>{future ? "—" : format(actual)}</span>
      {goal !== null && <span className="text-muted-foreground"> / {format(goal)}</span>}
    </span>
  );
}

export default async function GoalsPage({ searchParams }: { searchParams: Promise<{ yil?: string }> }) {
  await connection();
  const requestHeaders = await headers();
  const actor = await loadActor(requestHeaders);
  if (!can(actor, "finance.view")) return <NoAccess />;
  const canEdit = can(actor, "finance.edit");
  const today = istanbulDate(new Date());
  const { yil } = await searchParams;
  const year = yil && /^\d{4}$/.test(yil) ? yil : today.slice(0, 4);
  const [board, goals] = await Promise.all([getGoalBoard(requestHeaders, year, today), listGoalMonths(requestHeaders, year)]);
  const money = (v: number | null) => (v === null ? "—" : tlShort(v));

  return (
    <PanelShell
      title="Hedefler"
      lede="Ayın cirosu, gider karşılama, marj, trafo ve tahsilat hedefleri; gerçekle yan yana. Ciro kesilen her faturadan (onay beklese de) KDV hariç sayılır, iade hariç."
      warning={goals.every((g) => !g) ? `${year} için hedef girilmemiş. “Yılı doldur” ile on iki ayı birden yazın, sonra ayları tek tek düzeltin.` : undefined}
      actions={
        <>
          <Button asChild variant="outline" size="icon" aria-label="Önceki yıl">
            <Link href={`?yil=${Number(year) - 1}`}>
              <ChevronLeft />
            </Link>
          </Button>
          <Button asChild variant="outline" size="icon" aria-label="Sonraki yıl">
            <Link href={`?yil=${Number(year) + 1}`}>
              <ChevronRight />
            </Link>
          </Button>
          {canEdit && <GoalButtons />}
        </>
      }
    >
      <GoalOverview board={board} />

      <DashCard title={`${year} ay ay`} description="Gerçek / hedef. Bir ayı açıp hedeflerini değiştirin.">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Ay</TableHead>
              <TableHead className="text-right">Ciro</TableHead>
              <TableHead className="text-right">Gider</TableHead>
              <TableHead className="text-right">Karşılama</TableHead>
              <TableHead className="text-right">Büyüme</TableHead>
              <TableHead className="text-right">Geçen yıla göre</TableHead>
              <TableHead className="text-right">Marj</TableHead>
              <TableHead className="text-right">Trafo</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {board.rows.map((r) => {
              const future = r.month > today.slice(0, 7);
              const running = r.month === today.slice(0, 7);
              const vs = { future, running };
              return (
                <TableRow key={r.month}>
                  <TableCell className="font-medium">
                    <OpenGoal month={r.month}>{monthLabel(r.month)}</OpenGoal>
                    {running && <span className="text-muted-foreground font-normal"> · sürüyor</span>}
                  </TableCell>
                  <TableCell className="text-right">
                    <Versus actual={r.revenue} goal={r.revenueGoal} format={money} {...vs} />
                  </TableCell>
                  <TableCell className="text-muted-foreground text-right tabular-nums">{future ? "—" : money(r.expenses)}</TableCell>
                  <TableCell className="text-right">
                    <Versus actual={r.coverage} goal={r.coverageGoal} format={times} {...vs} />
                  </TableCell>
                  <TableCell className="text-right">
                    <Versus actual={r.growth} goal={r.growthGoal} format={signed} {...vs} />
                  </TableCell>
                  <TableCell className="text-muted-foreground text-right tabular-nums">{future ? "—" : signed(r.yoy)}</TableCell>
                  <TableCell className="text-right">
                    <Versus actual={r.margin} goal={r.marginGoal} format={pct} {...vs} />
                  </TableCell>
                  <TableCell className="text-right">
                    <Versus actual={r.trafo} goal={r.trafoGoal} format={(v) => (v === null ? "—" : v.toLocaleString("tr-TR"))} {...vs} />
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </DashCard>

      <DashCard title="Krediler" description="Hedefin üstündeki ciro en yüksek faizli krediye önerilir; kalan anaparayı ödedikçe güncelleyin.">
        {board.loans.length === 0 ? (
          <p className="text-muted-foreground text-sm">Kredi eklenmemiş.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Banka</TableHead>
                <TableHead className="text-right">Kalan anapara</TableHead>
                <TableHead className="text-right">Yıllık faiz</TableHead>
                <TableHead className="text-right">Aylık taksit</TableHead>
                <TableHead>Son taksit</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {board.loans.map((l) => (
                <TableRow key={l.id} className={l.closedAt ? "text-muted-foreground" : ""}>
                  <TableCell>
                    <OpenLoan id={l.id}>{l.bank}</OpenLoan>
                    {l.description && <span className="text-muted-foreground"> · {l.description}</span>}
                    {l.closedAt && <span className="text-muted-foreground"> · kapandı</span>}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{tlShort(Number(l.balance))}</TableCell>
                  <TableCell className="text-right tabular-nums">%{Number(l.annualRate).toLocaleString("tr-TR")}</TableCell>
                  <TableCell className="text-right tabular-nums">{tlShort(Number(l.monthlyPayment))}</TableCell>
                  <TableCell className="tabular-nums">{l.endsOn ?? "—"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </DashCard>

      <GoalSheet year={year} goals={goals} canEdit={canEdit} />
      <LoanSheet loans={board.loans} canEdit={canEdit} />
    </PanelShell>
  );
}
