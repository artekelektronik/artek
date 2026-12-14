import { headers } from "next/headers";
import Link from "next/link";
import { connection } from "next/server";
import { AlertTriangle, ArrowLeftRight, ClipboardCheck, ClipboardList, Download, Package, TriangleAlert } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@artek/ui/components/alert";
import { Button } from "@artek/ui/components/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@artek/ui/components/card";
import { PanelShell } from "@/components/panel";
import { StatCard } from "@/components/stat-card";
import { MovementTypeBadge } from "@/components/stock-badges";
import { getDashboard, getStockSummary } from "@/lib/dashboard";
import { loadActor } from "@/lib/guard";
import { displayQuantity, formatDateTime } from "@/lib/labels";
import { lokasyonFor } from "@/lib/pickers";
import { listCategories } from "@/lib/products";
import { unitLabels } from "@/lib/quantity";
import { istanbulDate } from "@/lib/time";
import { ReceiptSheet } from "../mal-kabul/receipt-sheet";
import { MovementChart } from "../movement-chart";
import { StockOutSheet } from "../stok-cikisi/stock-out-sheet";
import { TransferSheet } from "../transfer/transfer-sheet";
import { CategoryChart } from "./category-chart";
import { CountDialog } from "./count-dialog";

export const metadata = { title: "Stok | Artek" };

// Stok's own dashboard: what needs attention, the charts, and every stock action as a sheet; the lists are one click away.
export default async function StockDashboardPage() {
  await connection();
  const requestHeaders = await headers();
  const actor = await loadActor(requestHeaders);
  const [d, s, countPlaces, categories] = await Promise.all([
    getDashboard(requestHeaders),
    getStockSummary(requestHeaders),
    lokasyonFor(actor, "count.perform"),
    listCategories(requestHeaders),
  ]);
  const notOpened = d.lokasyon.filter((l) => !l.openedAt);
  const adet = (units: (typeof s.categories)[number]["units"], id: string) => Number(units.find((u) => u.unit === "adet")?.physical[id] ?? 0);
  const byCategory = s.categories
    .map((c) => ({ category: c.category, quantities: s.lokasyon.map((l) => adet(c.units, l.id)) }))
    .filter((c) => c.quantities.some((q) => q > 0));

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
      {notOpened.length > 0 && (
        <Alert>
          <AlertTriangle />
          <AlertTitle>Açılış sayımı bekleniyor</AlertTitle>
          <AlertDescription>
            <p>{notOpened.map((l) => l.name).join(" ve ")} henüz açılmadı; açılış sayımı onaylanana kadar bu Lokasyonda stok hareketi kaydedilemez.</p>
            <Link href="/stok-girisi" className="text-foreground font-medium underline underline-offset-4">
              Stok girişine git
            </Link>
          </AlertDescription>
        </Alert>
      )}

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
        <Card>
          <CardHeader>
            <CardTitle>Giriş ve çıkış</CardTitle>
            <CardDescription>Son 6 ay, aylık kayıt sayısı</CardDescription>
            <CardAction className="flex gap-2">
              <Button asChild variant="outline" size="sm">
                <Link href="/mal-kabul">Mal kabuller</Link>
              </Button>
              <Button asChild variant="outline" size="sm">
                <Link href="/stok-cikisi">Çıkışlar</Link>
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent>
            <MovementChart thisMonth={istanbulDate(new Date()).slice(0, 7)} data={d.monthly} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Kategorilere göre stok</CardTitle>
            <CardDescription>Adet, Lokasyona göre</CardDescription>
            <CardAction>
              <Button asChild variant="outline" size="sm">
                <a href="/stok-durumu/csv">
                  <Download /> Dışa aktar
                </a>
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent>
            {byCategory.length === 0 ? <p className="text-muted-foreground text-sm">Henüz stok yok.</p> : <CategoryChart lokasyon={s.lokasyon.map((l) => l.name)} rows={byCategory} />}
          </CardContent>
        </Card>
      </div>

      <div className={`grid grid-cols-1 gap-4 ${d.belowMinimum?.length ? "xl:grid-cols-2" : ""}`}>
        <Card>
          <CardHeader>
            <CardTitle>Son hareketler</CardTitle>
            <CardAction>
              <Button asChild variant="outline" size="sm">
                <Link href="/hareketler">Tümü</Link>
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent>
            {d.recent.length === 0 ? (
              <p className="text-muted-foreground text-sm">Henüz hareket yok.</p>
            ) : (
              <ul className="divide-y">
                {d.recent.map((m) => (
                  <li key={m.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                    <div className="flex min-w-0 flex-col">
                      <span className="flex flex-wrap items-center gap-2">
                        <Link href={`/urunler/${m.productId}`} className="truncate font-medium underline-offset-4 hover:underline">
                          {m.productName}
                        </Link>
                        <MovementTypeBadge type={m.type} />
                      </span>
                      <span className="text-muted-foreground text-xs">
                        {m.userName} · {formatDateTime(m.createdAt)}
                      </span>
                    </div>
                    <span className={`shrink-0 tabular-nums ${m.quantity.startsWith("-") ? "text-destructive" : "text-green-700 dark:text-green-400"}`}>
                      {m.quantity.startsWith("-") ? "" : "+"}
                      {displayQuantity(m.quantity)} {unitLabels[m.unit]}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        {d.belowMinimum && d.belowMinimum.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Kritik seviyenin altındakiler</CardTitle>
              <CardDescription>En acilden başlayarak, şirket toplamı / kritik seviye</CardDescription>
              <CardAction>
                <Button asChild variant="outline" size="sm">
                  <Link href="/stok-durumu?kritik=1">Tümü</Link>
                </Button>
              </CardAction>
            </CardHeader>
            <CardContent>
              <ul className="divide-y">
                {d.belowMinimum.slice(0, 6).map((p) => (
                  <li key={p.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                    <Link href={`/urunler/${p.id}`} className="min-w-0 truncate underline-offset-4 hover:underline">
                      <span className="font-mono">{p.code}</span> {p.name}
                    </Link>
                    <span className="text-muted-foreground shrink-0 tabular-nums">
                      <span className="text-destructive font-medium">{displayQuantity(p.total)}</span> / {displayQuantity(p.minLevel)} {unitLabels[p.unit]}
                    </span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}
      </div>
    </PanelShell>
  );
}
