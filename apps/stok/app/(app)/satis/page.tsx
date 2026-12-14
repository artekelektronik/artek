import { headers } from "next/headers";
import Link from "next/link";
import { connection } from "next/server";
import { CalendarCheck, Inbox, RotateCcw, UserPlus } from "lucide-react";
import { Button } from "@artek/ui/components/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@artek/ui/components/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@artek/ui/components/table";
import { HorizontalBarChart } from "@/components/horizontal-bar-chart";
import { NoAccess } from "@/components/no-access";
import { PanelShell } from "@/components/panel";
import { StatCard } from "@/components/stat-card";
import { tlShort } from "@/lib/finance";
import { loadActor } from "@/lib/guard";
import { can } from "@/lib/permissions";
import { getSalesDashboard } from "@/lib/sales-dashboard";
import { addDays, formatIstanbulTime, weekStart } from "@/lib/time";
import { NewCustomer } from "../musteriler/new-customer";
import { FollowUpChart } from "./followup-chart";

export const metadata = { title: "Satış | Artek" };

const dayText = (iso: string) => (iso ? new Date(`${iso}T12:00:00Z`).toLocaleDateString("tr-TR", { day: "numeric", month: "short", year: "numeric" }) : "—");
const weekText = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("tr-TR", { day: "numeric", month: "short" });

// Satış's own dashboard: what waits today, who to win back, and where Adaylar and Talepler stand; the boards are one click away.
export default async function SalesDashboardPage() {
  await connection();
  const requestHeaders = await headers();
  const actor = await loadActor(requestHeaders);
  if (!can(actor, "crm.view")) return <NoAccess />;
  const d = await getSalesDashboard(requestHeaders);
  const thisWeek = weekStart(d.today);
  const weeks = Array.from({ length: 8 }, (_, i) => {
    const w = addDays(thisWeek, 7 * (i - 7));
    const row = d.weeks.find((r) => r.week === w);
    return { week: weekText(w), call: row?.call ?? 0, email: row?.email ?? 0, failed: row?.failed ?? 0 };
  });
  const liveLeads = d.leads.reduce((sum, l) => sum + l.count, 0);

  return (
    <PanelShell
      title="Satış"
      lede={
        <>
          Bugün <b>{d.openFollowUps}</b> takip, <b>{d.waitingRequests.length}</b> yanıt bekleyen talep, bu hafta <b>{d.newLeads}</b> aday.
        </>
      }
      actions={
        <>
          <Button asChild variant="outline">
            <Link href="/musteriler/bugun">
              <CalendarCheck /> Takipler
            </Link>
          </Button>
          {can(actor, "crm.edit") && <NewCustomer />}
        </>
      }
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={CalendarCheck} label="Takipler" value={String(d.openFollowUps)} note="bugün aranacak ya da yazılacak" href="/musteriler/bugun" />
        <StatCard icon={RotateCcw} label="Geri kazanılacak" value={String(d.winBackCount)} note={`${d.customerCount} müşteriden, 3 aydır almayan`} href="/musteriler" />
        <StatCard icon={UserPlus} label="Adaylar" value={String(d.newLeads)} note={`bu hafta görülen · ${liveLeads} açık aday`} href="/musteriler/adaylar" />
        <StatCard icon={Inbox} label="Talepler" value={String(d.waitingRequests.length)} note="sitedeki formdan, yanıt bekliyor" href="/musteriler/talepler" />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Takipler</CardTitle>
            <CardDescription>Son 8 hafta, kapatılan öneriler</CardDescription>
            <CardAction className="flex gap-2">
              {can(actor, "crm.edit") && (
                <Button asChild variant="outline" size="sm">
                  <Link href="/musteriler/sebepler">Sebepler</Link>
                </Button>
              )}
              <Button asChild variant="outline" size="sm">
                <Link href="/musteriler/bugun">Takipler</Link>
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent>
            <FollowUpChart data={weeks} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Müşteriler önceliğe göre</CardTitle>
            <CardDescription>Faturalara göre; son fatura {dayText(d.asOf)}</CardDescription>
            <CardAction>
              <Button asChild variant="outline" size="sm">
                <Link href="/musteriler">Müşteriler</Link>
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent>
            <HorizontalBarChart series={["Müşteri"]} rows={d.priorities.map((p) => ({ label: p.label, values: [p.count] }))} unit="müşteri" className="h-64" />
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Geri kazanılacaklar</CardTitle>
            <CardDescription>Eskiden düzenli alıp 3 aydır gelmeyenler, en büyükten</CardDescription>
            <CardAction>
              <Button asChild variant="outline" size="sm">
                <Link href="/musteriler">Tümü</Link>
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent>
            {d.winBack.length === 0 ? (
              <p className="text-muted-foreground text-sm">Geri kazanılacak müşteri yok.</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Müşteri</TableHead>
                    <TableHead>Şehir</TableHead>
                    <TableHead className="text-right">Alım</TableHead>
                    <TableHead>Son alım</TableHead>
                    <TableHead className="text-right">Toplam</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {d.winBack.map((c) => (
                    <TableRow key={c.id}>
                      <TableCell>
                        <Link href={`/musteriler?secili=${c.id}`} className="font-medium underline-offset-4 hover:underline">
                          {c.name}
                        </Link>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{c.city || "—"}</TableCell>
                      <TableCell className="text-muted-foreground text-right tabular-nums">{c.orderDays} kez</TableCell>
                      <TableCell className="text-muted-foreground tabular-nums">{dayText(c.lastOn)}</TableCell>
                      <TableCell className="text-right font-medium tabular-nums">{tlShort(c.sales)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Adaylar</CardTitle>
            <CardDescription>Arşivde olmayanlar, durumuna göre</CardDescription>
            <CardAction>
              <Button asChild variant="outline" size="sm">
                <Link href="/musteriler/adaylar">Tümü</Link>
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-col gap-3">
              {d.leads.map((l) => (
                <li key={l.status} className="flex flex-col gap-1 text-sm">
                  <div className="flex justify-between">
                    <span>{l.label}</span>
                    <span className="font-medium tabular-nums">{l.count}</span>
                  </div>
                  <div className="bg-muted h-1.5 overflow-hidden rounded-full">
                    <div className="bg-primary h-full rounded-full" style={{ width: `${liveLeads ? (l.count / liveLeads) * 100 : 0}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Yanıt bekleyen talepler</CardTitle>
          <CardDescription>Sitedeki teklif formundan gelenler</CardDescription>
          <CardAction>
            <Button asChild variant="outline" size="sm">
              <Link href="/musteriler/talepler">Tümü</Link>
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent>
          {d.waitingRequests.length === 0 ? (
            <p className="text-muted-foreground text-sm">Yanıt bekleyen talep yok.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Kimden</TableHead>
                  <TableHead>Konu</TableHead>
                  <TableHead>İletişim</TableHead>
                  <TableHead>Geldi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {d.waitingRequests.slice(0, 6).map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="font-medium">{r.name}</TableCell>
                    <TableCell className="text-muted-foreground max-w-md truncate">{[r.productCode, r.subject ?? r.message].filter(Boolean).join(" · ")}</TableCell>
                    <TableCell className="text-muted-foreground">{r.contact}</TableCell>
                    <TableCell className="text-muted-foreground tabular-nums">{formatIstanbulTime(r.createdAt)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </PanelShell>
  );
}
