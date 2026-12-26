import { headers } from "next/headers";
import Link from "next/link";
import { connection } from "next/server";
import { CalendarCheck, Inbox, RotateCcw, UserPlus } from "lucide-react";
import { Button } from "@artek/ui/components/button";
import { CardLink, DashCard } from "@/components/dash-card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@artek/ui/components/table";
import { HorizontalBarChart } from "@/components/horizontal-bar-chart";
import { NoAccess } from "@/components/no-access";
import { PanelShell } from "@/components/panel";
import { StatCard } from "@/components/stat-card";
import { tlShort } from "@/lib/finance";
import { loadActor } from "@/lib/guard";
import { can } from "@/lib/permissions";
import { opportunitiesEnabled } from "@/lib/opportunity-flag";
import { opportunitySummary } from "@/lib/opportunities";
import { getSalesDashboard } from "@/lib/sales-dashboard";
import { addDays, formatIstanbulTime, weekStart } from "@/lib/time";
import { NewCustomer } from "../musteriler/new-customer";
import { FollowUpChart } from "./followup-chart";

export const metadata = { title: "Satış | Artek" };

const dayText = (iso: string) => (iso ? new Date(`${iso}T12:00:00Z`).toLocaleDateString("tr-TR", { day: "numeric", month: "short", year: "numeric" }) : "—");
const weekText = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("tr-TR", { day: "numeric", month: "short" });

// Satış dashboard; the boards are one click away.
export default async function SalesDashboardPage() {
  await connection();
  const requestHeaders = await headers();
  const actor = await loadActor(requestHeaders);
  if (!can(actor, "crm.view")) return <NoAccess />;
  const [d, firsat] = await Promise.all([getSalesDashboard(requestHeaders), opportunitiesEnabled() ? opportunitySummary(requestHeaders) : null]);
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
        <StatCard icon={Inbox} label="Talepler" value={String(d.waitingRequests.length)} note="siteden, telefondan ve WhatsApp'tan, yanıt bekliyor" href="/musteriler/talepler" />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <DashCard
          title="Takipler"
          description="Son 8 hafta, kapatılan öneriler"
          action={
            <>
              {can(actor, "crm.edit") && (
                <CardLink href="/musteriler/sebepler">Sebepler</CardLink>
              )}
              <CardLink href="/musteriler/bugun">Takipler</CardLink>
            </>
          }
        >
          <FollowUpChart data={weeks} />
        </DashCard>

        <DashCard
          title="Müşteriler önceliğe göre"
          description={`Faturalara göre; son fatura ${dayText(d.asOf)}`}
          action={<CardLink href="/musteriler">Müşteriler</CardLink>}
        >
          <HorizontalBarChart series={["Müşteri"]} rows={d.priorities.map((p) => ({ label: p.label, values: [p.count] }))} unit="müşteri" className="h-64" />
        </DashCard>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <DashCard className="xl:col-span-2"
          title="Geri kazanılacaklar"
          description="Eskiden düzenli alıp 3 aydır gelmeyenler, en büyükten"
          action={<CardLink href="/musteriler">Tümü</CardLink>}
        >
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
        </DashCard>

        <DashCard
          title="Adaylar"
          description="Arşivde olmayanlar, durumuna göre"
          action={<CardLink href="/musteriler/adaylar">Tümü</CardLink>}
        >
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
        </DashCard>
      </div>

      {firsat && (
        <DashCard
          title="Ürün fırsatları"
          description="Ürünler ve özel yapım için bulunan firmalarda neler oldu"
          action={<CardLink href="/musteriler/adaylar/firsatlar">Tümü</CardLink>}
        >
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              { label: "Taslak", value: firsat.drafts, note: `${firsat.approved} onaylı, gönderim bekliyor` },
              { label: "Takip", value: firsat.followUps, note: `${firsat.overdue} bugün veya gecikmiş` },
              { label: "Ulaşılan firma", value: firsat.reached, note: "son 30 günde görüşme kaydı" },
              { label: "Paylaşım kapalı", value: firsat.blocked, note: "rakip, hiçbir üründe yazılmaz" },
            ].map((s) => (
              <div key={s.label} className="flex flex-col gap-0.5">
                <span className="text-muted-foreground text-sm">{s.label}</span>
                <span className="text-2xl font-semibold tracking-tight tabular-nums">{s.value}</span>
                <span className="text-muted-foreground text-xs">{s.note}</span>
              </div>
            ))}
          </div>
          {firsat.works.length > 0 && (
            <ul className="mt-4 flex flex-col divide-y border-t text-sm">
              {firsat.works.map((w) => (
                <li key={w.href} className="flex items-center justify-between gap-3 py-2">
                  <Link href={w.href} className="min-w-0 truncate font-medium underline-offset-4 hover:underline">
                    {w.name}
                  </Link>
                  <span className="text-muted-foreground shrink-0 tabular-nums">
                    {w.drafts} taslak · {w.followUps} takip
                  </span>
                </li>
              ))}
            </ul>
          )}
        </DashCard>
      )}

      <DashCard
        title="Yanıt bekleyen talepler"
        description="Site formu, telefon, WhatsApp ve e-posta ile gelenler"
        action={<CardLink href="/musteriler/talepler">Tümü</CardLink>}
      >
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
      </DashCard>
    </PanelShell>
  );
}
