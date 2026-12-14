import { headers } from "next/headers";
import Link from "next/link";
import { connection } from "next/server";
import { ArrowLeftRight, ClipboardCheck, ClipboardList, Download, Package, TriangleAlert } from "lucide-react";
import { Button } from "@artek/ui/components/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@artek/ui/components/table";
import { CardLink, DashCard } from "@/components/dash-card";
import { HorizontalBarChart } from "@/components/horizontal-bar-chart";
import { PanelShell } from "@/components/panel";
import { StatCard } from "@/components/stat-card";
import { BelowMinimumList, OpeningAlert } from "@/components/stock-notes";
import { MovementTypeBadge } from "@/components/stock-badges";
import { WeekStockOuts } from "@/components/week-stock-outs";
import { getDashboard, getStockSummary } from "@/lib/dashboard";
import { loadActor } from "@/lib/guard";
import { displayQuantity, formatDateTime } from "@/lib/labels";
import { lokasyonFor } from "@/lib/pickers";
import { listCategories } from "@/lib/products";
import { getWeekStockOuts } from "@/lib/stock-out-report";
import { unitLabels } from "@/lib/quantity";
import { istanbulDate } from "@/lib/time";
import { ReceiptSheet } from "../mal-kabul/receipt-sheet";
import { MovementChart } from "../movement-chart";
import { StockOutSheet } from "../stok-cikisi/stock-out-sheet";
import { TransferSheet } from "../transfer/transfer-sheet";
import { CountDialog } from "./count-dialog";

export const metadata = { title: "Stok | Artek" };

// Stok dashboard: what needs attention, the charts, and every stock action as a sheet.
export default async function StockDashboardPage() {
  await connection();
  const requestHeaders = await headers();
  const actor = await loadActor(requestHeaders);
  const [d, s, countPlaces, categories, week] = await Promise.all([
    getDashboard(requestHeaders),
    getStockSummary(requestHeaders, { values: false }),
    lokasyonFor(actor, "count.perform"),
    listCategories(requestHeaders),
    getWeekStockOuts(requestHeaders),
  ]);
  const adet = (units: (typeof s.categories)[number]["units"], id: string) => Number(units.find((u) => u.unit === "adet")?.physical[id] ?? 0);
  const byCategory = s.categories
    .map((c) => ({ label: c.category, values: s.lokasyon.map((l) => adet(c.units, l.id)) }))
    .filter((c) => c.values.some((q) => q > 0));

  return (
    <PanelShell
      title="Stok"
      lede={
        <>
          Bugün <b>{d.movementsToday}</b> hareket, <b>{d.transfersOnTheWay}</b> yoldaki transfer, <b>{d.openCounts}</b> açık sayım.
        </>
      }
      actions={
        <>
          <Button asChild variant="outline">
            <Link href="/stok-girisi">
              <ClipboardCheck /> Stok girişi
            </Link>
          </Button>
          {countPlaces.length > 0 && <CountDialog lokasyon={countPlaces.map((l) => ({ id: l.id, name: l.name }))} categories={categories} />}
          <TransferSheet variant="outline" />
          <StockOutSheet variant="outline" />
          <ReceiptSheet />
        </>
      }
    >
      <OpeningAlert lokasyon={d.lokasyon} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Package} label="Stok durumu" value={s.overall.products.toLocaleString("tr-TR")} note="stokta ürün · Lokasyona göre gör" href="/stok-durumu" />
        {d.belowMinimum ? (
          <StatCard
            icon={TriangleAlert}
            label="Kritik seviyenin altında"
            value={String(d.belowMinimum.length)}
            note={d.noMinimumCount ? `${d.noMinimumCount} üründe sınır girilmemiş` : "Tüm ürünlerde sınır var"}
            href="/stok-durumu?kritik=1"
          />
        ) : (
          <StatCard icon={ArrowLeftRight} label="Bugünkü hareket" value={String(d.movementsToday)} note="Tüm hareketleri gör" href="/hareketler" />
        )}
        <StatCard icon={ArrowLeftRight} label="Transferler" value={String(d.transfersOnTheWay)} note="yolda, teslim alınmayı bekliyor" href="/transfer" />
        <StatCard icon={ClipboardList} label="Sayımlar" value={String(d.openCounts)} note="açık sayım" href="/sayim" />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <DashCard
          title="Giriş ve çıkış"
          description="Son 6 ay, aylık kayıt sayısı"
          action={
            <>
              <CardLink href="/mal-kabul">Mal kabuller</CardLink>
              <CardLink href="/stok-cikisi">Çıkışlar</CardLink>
            </>
          }
        >
          <MovementChart thisMonth={istanbulDate(new Date()).slice(0, 7)} data={d.monthly} />
        </DashCard>

        <DashCard
          title="Kategorilere göre stok"
          description="Adet, Lokasyona göre"
          action={
            <>
              <Button asChild variant="outline" size="sm">
                <a href="/stok-durumu/csv">
                  <Download /> Dışa aktar
                </a>
              </Button>
            </>
          }
        >
          {byCategory.length === 0 ? <p className="text-muted-foreground text-sm">Henüz stok yok.</p> : <HorizontalBarChart series={s.lokasyon.map((l) => l.name)} rows={byCategory} unit="adet" />}
        </DashCard>
      </div>

      <div className="flex flex-col gap-4">
        <DashCard
          title="Son hareketler"
          action={<CardLink href="/hareketler">Tümü</CardLink>}
        >
          {d.recent.length === 0 ? (
            <p className="text-muted-foreground text-sm">Henüz hareket yok.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Ürün</TableHead>
                  <TableHead>Hareket</TableHead>
                  <TableHead>Lokasyon</TableHead>
                  <TableHead>Kaydeden</TableHead>
                  <TableHead>Tarih</TableHead>
                  <TableHead className="text-right">Miktar</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {d.recent.map((m) => {
                  const out = m.quantity.startsWith("-");
                  return (
                    <TableRow key={m.id}>
                      <TableCell>
                        <Link href={`/urunler/${m.productId}`} className="flex flex-col underline-offset-4 hover:underline">
                          <span className="font-medium">{m.productName}</span>
                          <span className="text-muted-foreground font-mono text-xs">{m.productCode}</span>
                        </Link>
                      </TableCell>
                      <TableCell>
                        <MovementTypeBadge type={m.type} />
                      </TableCell>
                      <TableCell className="text-muted-foreground">{m.lokasyonName ?? "—"}</TableCell>
                      <TableCell className="text-muted-foreground">{m.userName}</TableCell>
                      <TableCell className="text-muted-foreground tabular-nums">{formatDateTime(m.createdAt)}</TableCell>
                      <TableCell className={`text-right font-medium tabular-nums ${out ? "text-destructive" : "text-green-700 dark:text-green-400"}`}>
                        {out ? "" : "+"}
                        {displayQuantity(m.quantity)} {unitLabels[m.unit]}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </DashCard>

        {d.belowMinimum && d.belowMinimum.length > 0 && (
          <DashCard
            title="Kritik seviyenin altındakiler"
            description="En acilden başlayarak, şirket toplamı / kritik seviye"
            action={<CardLink href="/stok-durumu?kritik=1">Tümü</CardLink>}
          >
            <BelowMinimumList rows={d.belowMinimum.slice(0, 6)} />
          </DashCard>
        )}
        <WeekStockOuts week={week} />
      </div>
    </PanelShell>
  );
}
