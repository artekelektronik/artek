import Link from "next/link";
import { headers } from "next/headers";
import { connection } from "next/server";
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@artek/ui/components/table";
import { CardLink } from "@/components/dash-card";
import { NoAccess } from "@/components/no-access";
import { PanelCard, PanelShell, StatTile } from "@/components/panel";
import { CategoryBadge } from "@/components/stock-badges";
import { tl, tlShort } from "@/lib/finance-calc";
import { displayQuantity } from "@/lib/labels";
import { unitLabels } from "@/lib/quantity";
import { dormantDays, dormantWhen, monthsText, overviewTiles, pct, type OverviewItem } from "@/lib/stock-overview";
import { dayText } from "@/lib/stok-deck-calc";
import { getStockOverview } from "@/lib/stok-deck";

export const metadata = { title: "Stok özeti | Artek" };

const money = (v: number) => (v ? tl(v) : "0 TL");

function Products({ rows, idle }: { rows: OverviewItem[]; idle?: boolean }) {
  if (rows.length === 0) return <p className="text-muted-foreground text-sm">{idle ? "Bu listede fiyatı girilmiş ürün yok." : "Alış fiyatı girilmiş ürün yok."}</p>;
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Ürün</TableHead>
          <TableHead className="text-right">Stok</TableHead>
          <TableHead className="text-right">Alış değeri</TableHead>
          <TableHead className="text-right">90 günde çıkan</TableHead>
          <TableHead className="text-right">{idle ? "Kaç gündür bekliyor" : "Son çıkış"}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((r) => (
          <TableRow key={r.id}>
            <TableCell>
              <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <Link href={`/urunler/${r.id}`} className="font-medium underline-offset-4 hover:underline">
                  {r.name}
                </Link>
                <CategoryBadge category={r.category} />
                <span className="text-muted-foreground font-mono text-xs">{r.code}</span>
              </span>
            </TableCell>
            <TableCell className="text-right tabular-nums">
              {displayQuantity(String(r.total))} {unitLabels[r.unit]}
            </TableCell>
            <TableCell className="text-right tabular-nums">{money(r.purchaseTl)}</TableCell>
            <TableCell className="text-right tabular-nums">{r.out90 ? `${displayQuantity(String(r.out90))} ${unitLabels[r.unit]}` : "çıkmadı"}</TableCell>
            <TableCell className="text-muted-foreground text-right tabular-nums">{idle ? (r.idleDays === null ? "bilinmiyor" : `${r.idleDays} gün`) : r.lastOutOn ? dayText(r.lastOutOn) : "hiç çıkmadı"}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

export default async function StockOverviewPage() {
  await connection();
  const data = await getStockOverview(await headers());
  if (!data) return <NoAccess />;
  const { overview: o, rates } = data;
  const tiles = overviewTiles(o, true, (v) => (v ? tl(v) : "0 TL"));
  const when = dormantWhen(o.rule);
  const dormantTitle = o.rule.kind === "never" ? "Hiç çıkmayan" : "Durgun stok";
  const reading = [
    `Stokta alış fiyatıyla ${tlShort(o.purchaseTl)} var; satış fiyatıyla ${o.saleCounted ? tlShort(o.saleTl) : "bilinmiyor"}.`,
    o.dormantCount ? `${tlShort(o.dormantTl)}'si (${o.dormantShare === null ? "pay bilinmiyor" : pct(o.dormantShare)}) ${o.dormantCount} üründe ${when}.` : `${when[0].toUpperCase()}${when.slice(1)} ürün yok.`,
    o.rule.kind === "never" ? `Kayıtlar ${dormantDays} günü doldurunca ölçü "6 aydır çıkmayan" olur.` : "",
    o.monthsOfStock === null ? "Son 90 günde çıkış olmadığı için kaç aylık stok olduğu hesaplanamıyor." : `Son 90 günün hızıyla eldeki stok ${monthsText(o.monthsOfStock)} yeter.`,
    o.missingAny ? `${o.missingAny} ürünün fiyatı eksik; onlar değere katılmıyor, rakamlar o kadar eksik.` : "Stoktaki her ürünün iki fiyatı da girili.",
  ];

  return (
    <PanelShell
      title="Stok özeti"
      lede={
        <>
          {reading.filter(Boolean).join(" ")}{" "}
          {rates ? `Kur: 1 USD = ${rates.USD.toLocaleString("tr-TR")} TL, 1 EUR = ${rates.EUR.toLocaleString("tr-TR")} TL (TCMB, ${rates.date}).` : "TCMB kuru şu an alınamadı; yalnızca TL fiyatlı ürünler sayıldı."}
        </>
      }
      actions={
        <>
          <CardLink href="/stok-durumu">Stok durumu</CardLink>
          <CardLink href="/finans/stok-degeri">Dört fiyatla değer</CardLink>
        </>
      }
    >
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {tiles.map((t) => (
          <StatTile key={t.key} label={t.label} value={t.value} note={t.note} />
        ))}
      </div>

      <PanelCard title="Para nerede: Lokasyona göre" note="Her ürün durduğu yerde, alış fiyatıyla; yoldaki transfer ayrı satırda.">
        {o.lokasyon.length ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Lokasyon</TableHead>
                <TableHead className="text-right">Ürün</TableHead>
                <TableHead className="text-right">Alış değeri</TableHead>
                <TableHead className="text-right">Satış değeri</TableHead>
                <TableHead className="text-right">{dormantTitle}</TableHead>
                <TableHead className="text-right">Alış fiyatı eksik</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {o.lokasyon.map((l) => (
                <TableRow key={l.id}>
                  <TableCell className="font-medium">{l.id === "yolda" ? l.name : <Link href={`/stok-durumu?lokasyon=${l.id}`} className="underline-offset-4 hover:underline">{l.name}</Link>}</TableCell>
                  <TableCell className="text-right tabular-nums">{l.products}</TableCell>
                  <TableCell className="text-right tabular-nums">{money(l.purchaseTl)}</TableCell>
                  <TableCell className="text-right tabular-nums">{money(l.saleTl)}</TableCell>
                  <TableCell className="text-right tabular-nums">{l.dormantCount ? `${money(l.dormantTl)} · ${l.dormantCount} ürün` : "yok"}</TableCell>
                  <TableCell className="text-right tabular-nums">{l.missingPurchase || "yok"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
            <TableFooter>
              <TableRow>
                <TableCell>Toplam</TableCell>
                <TableCell className="text-right tabular-nums">{o.stocked}</TableCell>
                <TableCell className="text-right tabular-nums">{money(o.purchaseTl)}</TableCell>
                <TableCell className="text-right tabular-nums">{money(o.saleTl)}</TableCell>
                <TableCell className="text-right tabular-nums">{o.dormantCount ? `${money(o.dormantTl)} · ${o.dormantCount} ürün` : "yok"}</TableCell>
                <TableCell className="text-right tabular-nums">{o.missingPurchase || "yok"}</TableCell>
              </TableRow>
            </TableFooter>
          </Table>
        ) : (
          <p className="text-muted-foreground text-sm">Henüz stok yok.</p>
        )}
      </PanelCard>

      <PanelCard title="Para nerede: kategoriye göre" note={`Stoktaki ${o.stocked} ürün, ${o.products} kayıtlı ürünün içinden. ${dormantTitle}: ${when}.`}>
        {o.categories.length ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Kategori</TableHead>
                <TableHead className="text-right">Ürün</TableHead>
                <TableHead className="text-right">Alış değeri</TableHead>
                <TableHead className="text-right">Satış değeri</TableHead>
                <TableHead className="text-right">90 günde çıkan</TableHead>
                <TableHead className="text-right">{dormantTitle}</TableHead>
                <TableHead className="text-right">Alış fiyatı eksik</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {o.categories.map((c) => (
                <TableRow key={c.category}>
                  <TableCell className="font-medium">{c.category}</TableCell>
                  <TableCell className="text-right tabular-nums">{c.products}</TableCell>
                  <TableCell className="text-right tabular-nums">{money(c.purchaseTl)}</TableCell>
                  <TableCell className="text-right tabular-nums">{money(c.saleTl)}</TableCell>
                  <TableCell className="text-right tabular-nums">{money(c.out90Tl)}</TableCell>
                  <TableCell className="text-right tabular-nums">{c.dormantCount ? `${money(c.dormantTl)} · ${c.dormantCount} ürün` : "yok"}</TableCell>
                  <TableCell className="text-right tabular-nums">{c.missingPurchase || "yok"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
            <TableFooter>
              <TableRow>
                <TableCell>Toplam</TableCell>
                <TableCell className="text-right tabular-nums">{o.stocked}</TableCell>
                <TableCell className="text-right tabular-nums">{money(o.purchaseTl)}</TableCell>
                <TableCell className="text-right tabular-nums">{money(o.saleTl)}</TableCell>
                <TableCell className="text-right tabular-nums">{money(o.out90Tl)}</TableCell>
                <TableCell className="text-right tabular-nums">{o.dormantCount ? `${money(o.dormantTl)} · ${o.dormantCount} ürün` : "yok"}</TableCell>
                <TableCell className="text-right tabular-nums">{o.missingPurchase || "yok"}</TableCell>
              </TableRow>
            </TableFooter>
          </Table>
        ) : (
          <p className="text-muted-foreground text-sm">Henüz stok yok.</p>
        )}
      </PanelCard>

      <PanelCard title="Alış ile satış arası" note="İki fiyatı da girilmiş ürünlerde, eldeki stok için.">
        <p className="text-sm leading-relaxed">
          {o.marginCounted
            ? `${o.marginCounted} üründe eldeki stok satış fiyatıyla alışının ${o.marginTl >= 0 ? `${tlShort(o.marginTl)} üstünde` : `${tlShort(-o.marginTl)} altında`}. ${o.belowCost ? `${o.belowCost} üründe satış fiyatı alışın altında; önce onlara bak.` : "Hiçbir üründe satış fiyatı alışın altında değil."}`
            : "İki fiyatı da girilmiş ürün yok; fark hesaplanamıyor."}
        </p>
      </PanelCard>

      <PanelCard title="En çok para bağlayan 10 ürün" note="Alış değerine göre; son çıkış tarihi yanında.">
        <Products rows={o.topValue} />
      </PanelCard>

      <PanelCard id="durgun" title={`${dormantTitle}: ${when.replace("çıkmadı", "çıkmayan")} en değerli 10 ürün`} note={o.dormantCount ? `${o.dormantCount} ürün, alış fiyatıyla ${money(o.dormantTl)}.${o.rule.kind === "idle" ? " Ölü stok kartları bu listeden düşer." : ""}` : "Bu listede ürün yok."}>
        <Products rows={o.topDormant} idle />
      </PanelCard>
    </PanelShell>
  );
}
