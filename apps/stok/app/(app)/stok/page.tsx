import { headers } from "next/headers";
import Link from "next/link";
import { connection } from "next/server";
import { Banknote, Boxes, ClipboardCheck, Percent } from "lucide-react";
import { Button } from "@artek/ui/components/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@artek/ui/components/table";
import { CardLink, DashCard } from "@/components/dash-card";
import { PanelShell } from "@/components/panel";
import { OpeningAlert } from "@/components/stock-notes";
import { MovementTypeBadge } from "@/components/stock-badges";
import { WeekStockOuts } from "@/components/week-stock-outs";
import { getDashboard } from "@/lib/dashboard";
import { loadActor } from "@/lib/guard";
import { displayQuantity, formatDateTime } from "@/lib/labels";
import { listLokasyon } from "@/lib/lokasyon";
import { lokasyonFor } from "@/lib/pickers";
import { listCategories } from "@/lib/products";
import { getStockDeck } from "@/lib/stok-deck";
import { checksExplain, monthExplain, num, numbersCards, ofThem, stockDeckKindLabels } from "@/lib/stok-deck-calc";
import { getWeekStockOuts } from "@/lib/stock-out-report";
import { unitLabels } from "@/lib/quantity";
import { ReceiptSheet } from "../mal-kabul/receipt-sheet";
import { StockOutSheet } from "../stok-cikisi/stock-out-sheet";
import { TransferSheet } from "../transfer/transfer-sheet";
import { CountDialog } from "./count-dialog";
import { ExplainButton } from "./explain-sheet";
import { StockDeckBoard } from "./stock-deck-board";
import { UndoButton } from "./undo-button";

export const metadata = { title: "Stok | Artek" };

const dayText = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("tr-TR", { day: "numeric", month: "short" });
const timeText = (d: Date) => d.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Istanbul" });
const doneText = (c: { status: string; decision: string | null; skipReason: string | null }) =>
  c.status === "sonra"
    ? "yarına"
    : c.status === "atlandi"
      ? `atlandı: ${({ gerekmiyor: "gerekmiyor", zaten_yapildi: "zaten yapıldı", yanlis: "yanlış görünüyor" } as Record<string, string>)[c.skipReason ?? ""] ?? ""}`
      : ({ liste: "listeye eklendi", transfer: "sevk edildi", firma_bul: "firma aranıyor", fiyat_dusur: "fiyat düşürüldü", hatirlat: "hatırlatma kuruldu", okudum: "okundu" } as Record<string, string>)[c.decision ?? ""] ?? "yapıldı";

// Stok · Genel bakış: the day's deck. The server deals it from the stock; the person looks and presses one button.
// The charts live one click away on Grafikler; what changes day to day (exits, movements) stays here.
export default async function StockDeckPage() {
  await connection();
  const requestHeaders = await headers();
  const actor = await loadActor(requestHeaders);
  const [d, dash, countPlaces, categories, week, places] = await Promise.all([
    getStockDeck(requestHeaders),
    getDashboard(requestHeaders),
    lokasyonFor(actor, "count.perform"),
    listCategories(requestHeaders),
    getWeekStockOuts(requestHeaders),
    listLokasyon(),
  ]);
  const firstName = actor.name.split(" ")[0];
  const hour = Number(new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", hour12: false, timeZone: "Europe/Istanbul" }));
  const greeting = hour < 12 ? "Günaydın" : hour < 18 ? "İyi günler" : "İyi akşamlar";
  const streakNote = d.streak.days === 0 ? "bugün bitirirsen seri başlar" : d.streak.todayDone ? `bugün dahil ${d.streak.days}` : `bugün bitirirsen ${d.streak.days + 1}`;
  const kinds = [...d.open, ...d.doneToday].reduce((m, c) => m.set(c.kind, (m.get(c.kind) ?? 0) + 1), new Map<string, number>());
  const kindsText = [...kinds].map(([k, n]) => `${n} ${stockDeckKindLabels[k as keyof typeof stockDeckKindLabels].toLocaleLowerCase("tr")}`).join(", ");
  const notOpened = dash.lokasyon.filter((l) => !l.openedAt);
  const numberIcons = { deger: Banknote, urun: Boxes, endeks: Percent } as const;
  const checks = checksExplain(
    { belowMin: dash.belowMinimum === null ? null : dash.belowMinimum.length, noMin: dash.noMinimumCount ?? 0, noMinMovers: d.counts.noMinMovers, onTheWay: dash.transfersOnTheWay, openCounts: dash.openCounts, missingPrice: d.links.missingPrice, missingPriceMovers: d.counts.missingPriceMovers, movementsToday: dash.movementsToday },
    d.tasks,
  );

  return (
    <PanelShell
      title="Stok"
      lede={
        d.total === 0 ? (
          <>
            {greeting} {firstName}. Bugün kart yok: bitecek, bekleyen ya da vitrini açık ürün bulamadım. Stok değiştikçe kart düşer.
          </>
        ) : (
          <>
            {greeting} {firstName}. Bugün <b>{d.total}</b> kart hazırladım; <b>{ofThem(d.doneToday.length)}</b> bitti. Sayı değil, bugün değişen şeyler: {kindsText}. Yaklaşık {d.minutesLeft} dakika.
          </>
        )
      }
    >
      <div className="-mt-2 flex flex-wrap items-center gap-2">
        <Button asChild variant="outline">
          <Link href="/stok-girisi">
            <ClipboardCheck /> Stok girişi
          </Link>
        </Button>
        {countPlaces.length > 0 && <CountDialog lokasyon={countPlaces.map((l) => ({ id: l.id, name: l.name }))} categories={categories} />}
        <TransferSheet variant="outline" />
        <StockOutSheet variant="outline" />
        <ReceiptSheet />
      </div>
      <OpeningAlert lokasyon={dash.lokasyon} />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[2fr_1fr]">
        <div className="flex flex-col gap-4">
        <StockDeckBoard
          cards={d.open}
          doneCount={d.doneToday.length}
          minutesLeft={d.minutesLeft}
          abilities={{ canEdit: d.canEdit, canTransferFrom: d.canTransferFrom, canLowerPrice: d.canLowerPrice, canFindFirms: d.canFindFirms, canManageProducts: d.canManageProducts, finance: d.finance }}
          pickers={{ lokasyon: places.map((l) => ({ id: l.id, name: l.name })), categories }}
          after={{ tomorrow: d.tomorrow, tasks: d.tasks }}
        />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {numbersCards(d.numbers, d.finance).map((c) => {
              const Icon = numberIcons[c.key];
              return (
                <Link key={c.key} href={c.href} className="bg-card hover:bg-muted/40 flex flex-col gap-1 rounded-xl border p-4 transition-colors">
                  <span className="text-muted-foreground flex items-center justify-between text-sm">
                    {c.label}
                    <Icon className="size-4" />
                  </span>
                  <span className="text-2xl font-semibold tracking-tight tabular-nums">{c.value}</span>
                  <span className="text-muted-foreground text-xs leading-relaxed">{c.note}</span>
                </Link>
              );
            })}
        </div>
        </div>

        <div className="flex flex-col gap-4">
          <Side title="Bugün bitenler" note={d.doneToday.length ? `${d.doneToday.length} · yanlışsa Geri al` : "0"}>
            {d.doneToday.length === 0 ? (
              <p className="text-muted-foreground text-sm">Henüz yok.</p>
            ) : (
              <ul className="divide-y text-sm">
                {d.doneToday.map((c) => (
                  <li key={c.id} className="flex items-start justify-between gap-3 py-1.5">
                    <span className="min-w-0 truncate">
                      <span className="text-green-600 dark:text-green-400">✓</span> {c.title}
                    </span>
                    <span className="text-muted-foreground flex shrink-0 items-center gap-2 text-xs">
                      {doneText(c)}, {timeText(c.decidedAt!)}
                      {d.canEdit && <UndoButton id={c.id} />}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Side>

          <Side title="Bu ay desteden çıkan" note="gerçek sonuç" action={<ExplainButton title="Bu ay desteden çıkan" explain={monthExplain(d.month, d.tasks)} />}>
            <div className="flex flex-col gap-3">
              <Result value={`${d.month.prevented.length} stoksuzluk önlendi`} note={d.month.prevented.length ? `${d.month.prevented.join(", ")}: kart sonrası 30 gün içinde mal kabul geldi` : "Alım kartından sonra 30 gün içinde gelen mal kabul burada sayılır."} />
              <Result
                value={d.month.melted.length ? `${d.month.melted.length} ölü stok eridi · ${num(d.month.melted.reduce((s, m) => s + m.units, 0))} birim` : "0 ölü stok eridi"}
                note={
                  d.month.melted.length
                    ? d.month.melted.map((m) => `${m.name}${m.valueTl !== null ? ` (${num(Math.round(m.valueTl))} TL)` : ""}`).join(", ")
                    : "Ölü stok kartından sonra çıkan adet burada sayılır."
                }
              />
              {(d.month.transfers > 0 || d.month.deferred > 0) && (
                <Result value={[d.month.transfers ? `${d.month.transfers} vitrin transferi` : "", d.month.deferred ? `radarla ${d.month.deferred} alım ertelendi` : ""].filter(Boolean).join(" · ")} note="desteden onaylanan" />
              )}
              <div className="border-t pt-3">
                <div className="text-sm">
                  {d.streak.days > 0 ? (
                    <>
                      Deste <b className="tabular-nums">{d.streak.days}</b> iş günüdür her gün bitti
                    </>
                  ) : (
                    "Seri henüz başlamadı"
                  )}
                </div>
                <p className="text-muted-foreground text-xs">{streakNote} · hedef 10, sonra kendine bir şey ısmarla</p>
              </div>
            </div>
          </Side>

          <Side title="Kontrol ettiklerim" note="her sabah" action={<ExplainButton title="Kontrol ettiklerim" explain={checks} />}>
            <ul className="divide-y text-xs">
              <Check label="Kritik seviyenin altında" value={dash.belowMinimum === null ? "yalnızca tüm Lokasyonları görenlere" : dash.belowMinimum.length ? `${dash.belowMinimum.length} ürün` : "yok"} href={dash.belowMinimum?.length ? "/stok-durumu?kritik=1" : undefined} warn={!!dash.belowMinimum?.length} />
              <Check label="Sınır girilmemiş ürün" value={dash.noMinimumCount === null ? "yalnızca tüm Lokasyonları görenlere" : dash.noMinimumCount ? `${dash.noMinimumCount}` : "yok"} href={dash.noMinimumCount ? "/stok-durumu?kritik=yok" : undefined} />
              <Check label="Yoldaki transfer" value={dash.transfersOnTheWay ? `${dash.transfersOnTheWay}, teslim bekliyor` : "yok"} href={dash.transfersOnTheWay ? "/transfer" : undefined} warn={dash.transfersOnTheWay > 0} />
              <Check label="Açık sayım" value={dash.openCounts ? `${dash.openCounts}` : "yok"} href={dash.openCounts ? "/sayim" : undefined} warn={dash.openCounts > 0} />
              <Check label="Fiyatı eksik ürün" value={d.links.missingPrice ? `${d.links.missingPrice}` : "yok"} href={d.links.missingPrice ? "/urunler?fiyat=yok,satis_eksik" : undefined} warn={d.links.missingPrice > 0} />
              <Check label="Açılış sayımı" value={notOpened.length ? `${notOpened.map((l) => l.name).join(", ")} bekliyor` : "her Lokasyon açık"} warn={notOpened.length > 0} />
              <Check label="Bugünkü hareket" value={`${dash.movementsToday}`} href="/hareketler" />
            </ul>
          </Side>
        </div>
      </div>

      <section className="rounded-xl border border-sky-200 bg-sky-50 p-5 dark:border-sky-900 dark:bg-sky-950/40">
        <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base font-medium text-sky-900 dark:text-sky-200">Haftanın özeti</h2>
          <span className="text-xs text-sky-800/80 dark:text-sky-300/80">
            {dayText(d.week.from)} – {dayText(d.week.to)}
          </span>
        </div>
        <ul className="flex flex-col gap-1 text-sm leading-relaxed">
          {d.week.sentences.map((s) => (
            <li key={s} className={s.startsWith("Öneri:") ? "font-medium" : undefined}>
              {s}
            </li>
          ))}
        </ul>
      </section>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <WeekStockOuts week={week} />
        <DashCard title="Son hareketler" action={<CardLink href="/hareketler">Tümü</CardLink>}>
          {dash.recent.length === 0 ? (
            <p className="text-muted-foreground text-sm">Henüz hareket yok.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Ürün</TableHead>
                  <TableHead>Hareket</TableHead>
                  <TableHead>Lokasyon</TableHead>
                  <TableHead>Tarih</TableHead>
                  <TableHead className="text-right">Miktar</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {dash.recent.map((m) => {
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
                      <TableCell className="text-muted-foreground">{m.lokasyonName ?? "belirtilmemiş"}</TableCell>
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
      </div>

      <div className="text-muted-foreground flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
        <span>Merak edersen:</span>
        <Small href="/stok-durumu">Stok durumu</Small>
        <span>·</span>
        <Small href="/stok/grafikler">Grafikler</Small>
        <span>·</span>
        <Small href="/stok/alim-listesi">Alım listesi{d.links.purchaseList ? ` · ${d.links.purchaseList}` : ""}</Small>
        <span>·</span>
        <Small href="/hareketler">Hareketler</Small>
        <span>·</span>
        <Small href="/mal-kabul">Mal kabuller</Small>
        <span>·</span>
        <Small href="/stok-cikisi">Çıkışlar</Small>
        <span>·</span>
        <Small href="/sayim">Sayımlar</Small>
        {d.finance && (
          <>
            <span>·</span>
            <Small href="/finans/stok-degeri">Stok değeri</Small>
          </>
        )}
        <span className="ml-auto">Hiçbir şey sen onaylamadan değişmez.</span>
      </div>
    </PanelShell>
  );
}

function Side({ title, note, action, children }: { title: string; note?: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="bg-card flex flex-col gap-2 rounded-xl border p-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold">{title}</h2>
        <span className="flex items-center gap-2">
          {note && <span className="text-muted-foreground text-xs">{note}</span>}
          {action}
        </span>
      </div>
      {children}
    </section>
  );
}

function Result({ value, note }: { value: string; note: string }) {
  return (
    <div>
      <div className="text-xl font-semibold tracking-tight tabular-nums">{value}</div>
      <p className="text-muted-foreground text-xs">{note}</p>
    </div>
  );
}

function Check({ label, value, href, warn }: { label: string; value: string; href?: string; warn?: boolean }) {
  const text = <span className={warn ? "text-amber-600 dark:text-amber-400" : "text-muted-foreground"}>{value}</span>;
  return (
    <li className="flex justify-between gap-3 py-1.5">
      <span>{label}</span>
      {href ? (
        <Link href={href} className="underline-offset-4 hover:underline">
          {text}
        </Link>
      ) : (
        text
      )}
    </li>
  );
}

function Small({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Button asChild variant="link" size="sm" className="text-muted-foreground h-auto p-0 text-xs">
      <Link href={href}>{children}</Link>
    </Button>
  );
}
