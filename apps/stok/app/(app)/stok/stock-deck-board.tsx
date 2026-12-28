"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { AlertTriangle, ArrowLeftRight, BookOpen, Check, Handshake, ListPlus, Radar, TrendingDown } from "lucide-react";
import { Button } from "@artek/ui/components/button";
import { Input } from "@artek/ui/components/input";
import { cn } from "@artek/ui/lib/utils";
import { toastResult } from "@/components/form-status";
import type { StockDeckCardRow } from "@/lib/stok-deck";
import { cardMenuFor, confidenceLabels, dayText, num, priceText, radarTopicLabels, skipReasons, stockDeckKindLabels, type NowTask, type SkipReason, type StockDeckKind } from "@/lib/stok-deck-calc";
import { addToListAction, approveTransferAction, closeRadarAction, findFirmsAction, laterStockCardAction, lowerPriceAction, markReadAction, reopenStockCardAction, skipStockCardAction } from "./actions";
import { CardMenu, type Editing } from "./card-menu";

export type Abilities = { canEdit: boolean; canTransferFrom: string[]; canLowerPrice: boolean; canFindFirms: boolean; canManageProducts: boolean; finance: boolean };
export type Pickers = { lokasyon: { id: string; name: string }[]; categories: string[] };
// What the empty deck shows: what tomorrow likely brings, and small jobs no card is dealt for.
export type After = { tomorrow: string[]; tasks: NowTask[] };

const kindIcon: Record<StockDeckKind, typeof ListPlus> = { alim: ListPlus, transfer: ArrowLeftRight, olu_stok: TrendingDown, radar: Radar, ders: BookOpen };
const kindTone: Record<StockDeckKind, string> = {
  alim: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300",
  transfer: "bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300",
  olu_stok: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  radar: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300",
  ders: "bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-300",
};

// One card at a time with the rest stacked behind it; progress, dots and minutes above; what comes next below.
export function StockDeckBoard({ cards, doneCount, minutesLeft, abilities, pickers, after }: { cards: StockDeckCardRow[]; doneCount: number; minutesLeft: number; abilities: Abilities; pickers: Pickers; after: After }) {
  const router = useRouter();
  const [closed, setClosed] = useState<string[]>([]); // closed here, until the page re-reads
  const [seen, setSeen] = useState(cards);
  if (seen !== cards) {
    setSeen(cards);
    setClosed([]);
  }
  const closedHere = cards.filter((c) => closed.includes(c.id));
  const shown = cards.filter((c) => !closed.includes(c.id));
  const total = doneCount + cards.length;
  const done = doneCount + closedHere.length;
  const current = shown[0];
  const minutes = Math.max(0, minutesLeft - closedHere.reduce((s, c) => s + c.minutes, 0));

  // A closed card can be taken back for a few seconds from the toast, and all day from "Bugün bitenler".
  function onClosed(id: string, saved: string) {
    setClosed((s) => [...s, id]);
    router.refresh();
    toast.success(`${saved} Kart kapatıldı.`, {
      duration: 8000,
      action: {
        label: "Geri al",
        onClick: async () => {
          if (toastResult(await reopenStockCardAction(id), "Kart geri geldi.")) {
            setClosed((s) => s.filter((x) => x !== id));
            router.refresh();
          }
        },
      },
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
        <span className="font-medium tabular-nums">
          {done} / {total}
        </span>
        <div className="bg-muted h-2 min-w-32 flex-1 overflow-hidden rounded-full">
          <div className="h-full rounded-full bg-green-500 transition-[width]" style={{ width: `${total ? (done / total) * 100 : 0}%` }} />
        </div>
        <span className="text-muted-foreground">{shown.length ? `yaklaşık ${minutes} dakika kaldı` : "bugünlük bitti"}</span>
      </div>
      <div className="flex gap-1.5">
        {Array.from({ length: total }, (_, i) => (
          <span key={i} className={cn("size-2.5 rounded-full", i < done ? "bg-green-500" : i === done && current ? "bg-foreground" : "bg-muted")} />
        ))}
      </div>

      {current ? (
        <div className="relative mt-4">
          {shown.length > 2 && <div className="bg-card/60 absolute inset-x-7 -top-4 h-full rounded-2xl border" />}
          {shown.length > 1 && <div className="bg-card/80 absolute inset-x-3.5 -top-2 h-full rounded-2xl border" />}
          <Card key={current.id} card={current} index={done + 1} abilities={abilities} pickers={pickers} onClosed={onClosed} />
        </div>
      ) : (
        <div className="flex flex-col gap-5 rounded-2xl border border-dashed p-6 sm:p-8">
          <div className="text-center">
            <p className="text-lg font-medium">{total ? "Deste bitti." : "Bugün kart yok."}</p>
            <p className="text-muted-foreground mt-1 text-sm">{total ? "Yarın sabah yenisi hazır; stok değişirse gün içinde düşer." : "Bitecek, bekleyen ya da vitrini açık ürün bulamadım; stok değiştikçe kart düşer."}</p>
          </div>
          <section className="flex flex-col gap-1.5 text-sm leading-relaxed">
            <h3 className="text-xs font-semibold tracking-wide uppercase">Yarın muhtemelen</h3>
            <ul className="flex flex-col gap-1">
              {after.tomorrow.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </section>
          {after.tasks.length > 0 && (
            <section className="flex flex-col gap-1.5 text-sm leading-relaxed">
              <h3 className="text-xs font-semibold tracking-wide uppercase">İstersen şimdi</h3>
              <ul className="divide-y">
                {after.tasks.map((t) => (
                  <li key={t.href} className="flex items-center justify-between gap-3 py-2">
                    <span>{t.text}</span>
                    <Button asChild variant="outline" size="sm" className="shrink-0">
                      <Link href={t.href}>{t.action}</Link>
                    </Button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}

      {shown.length > 1 && (
        <div className="bg-card rounded-xl border px-4 py-3">
          <div className="mb-1 flex items-baseline justify-between gap-3">
            <b className="text-sm">Destede sırada</b>
            <span className="text-muted-foreground text-xs">önce bitecekler, sonra vitrin, ölü stok, radar, ders</span>
          </div>
          <ul className="divide-y text-sm">
            {shown.slice(1).map((c, i) => (
              <li key={c.id} className="flex items-center justify-between gap-3 py-2">
                <span className="flex min-w-0 items-center gap-2">
                  <span className="bg-muted text-muted-foreground shrink-0 rounded-full px-2 text-xs tabular-nums">{done + i + 2}</span>
                  <span className={cn("shrink-0 rounded-full px-2 py-0.5 text-[11px]", kindTone[c.kind])}>{stockDeckKindLabels[c.kind]}</span>
                  <span className="truncate">{c.title}</span>
                </span>
                <span className="text-muted-foreground shrink-0 text-xs">{c.minutes} dk</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

type Asking = "atla" | null;

function Card({ card, index, abilities, pickers, onClosed }: { card: StockDeckCardRow; index: number; abilities: Abilities; pickers: Pickers; onClosed: (id: string, saved: string) => void }) {
  const router = useRouter();
  const d = card.details;
  const [editing, setEditing] = useState<Editing>(null);
  const menu = cardMenuFor(card.kind, !!card.productId, abilities);
  // "yazılı değil" on a row opens Ürünü düzenle on that field, for someone who may edit products.
  const missing = (text: string, field: Editing) =>
    menu.includes("duzenle") ? (
      <button type="button" onClick={() => setEditing(field)} className="text-amber-600 underline decoration-dotted underline-offset-4 hover:text-amber-700 dark:text-amber-400">
        {text}
      </button>
    ) : (
      text
    );
  const [quantity, setQuantity] = useState(d.suggested !== undefined ? String(d.suggested).replace(".", ",") : "");
  const [price, setPrice] = useState(d.suggestedPriceC ? priceText(d.suggestedPriceC) : "");
  const [asking, setAsking] = useState<Asking>(null);
  const [pending, start] = useTransition();
  const Icon = kindIcon[card.kind];
  const unit = d.unit ?? "";
  const currency = d.saleCurrency === "TRY" || !d.saleCurrency ? "TL" : d.saleCurrency;
  const canTransfer = card.kind === "transfer" && !!d.fromLokasyonId && abilities.canTransferFrom.includes(d.fromLokasyonId);

  const run = (work: () => Promise<Awaited<ReturnType<typeof laterStockCardAction>>>, saved: string, after?: (message?: string) => void) =>
    start(async () => {
      const state = await work();
      if (toastResult(state)) {
        onClosed(card.id, saved);
        after?.(state?.message);
      }
    });

  return (
    <section className="bg-card relative flex flex-col gap-3 rounded-2xl border p-4 shadow-sm sm:p-6">
      <div className="text-muted-foreground flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs">
        <span className="flex items-center gap-2">
          Kart {index}
          <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px]", kindTone[card.kind])}>
            <Icon className="size-3" /> {stockDeckKindLabels[card.kind]}
            {card.kind === "radar" && d.topic ? ` · ${radarTopicLabels[d.topic].toLocaleLowerCase("tr")}` : ""}
          </span>
        </span>
        {card.productId && (
          <span className="flex items-center gap-1">
            <Link href={`/urunler/${card.productId}`} className="underline-offset-4 hover:underline">
              ürün kartı
            </Link>
            <CardMenu cardId={card.id} productId={card.productId} items={menu} editing={editing} onEditing={setEditing} lokasyon={pickers.lokasyon} categories={pickers.categories} />
          </span>
        )}
      </div>
      <h2 className="text-xl font-semibold tracking-tight">{card.title}</h2>
      <p className="text-sm leading-relaxed">{card.why}</p>

      {card.kind === "alim" && (
        <Facts
          note="Alım listesine eklenecek satır · siparişi sen verirsin"
          rows={[
            ["Önerilen miktar", <QuantityField key="q" value={quantity} onChange={setQuantity} unit={unit} disabled={!abilities.canEdit || pending} />],
            ["Tedarikçi (üründe kayıtlı)", d.supplier ?? missing("yazılı değil", "supplier")],
            ["Son alım", d.lastPurchase ? `${dayText(d.lastPurchase.on)} · ${num(d.lastPurchase.quantity)} ${unit}` : "kayıt yok"],
            ["Kritik seviye", d.minLevel !== null && d.minLevel !== undefined ? `${num(d.minLevel)} ${unit}` : missing("girilmemiş", "minLevel")],
          ]}
        />
      )}
      {card.kind === "transfer" && (
        <Facts
          note={`${d.fromName} → ${d.toName} · Onayla deyince sevk belgesi oluşur`}
          rows={[
            ["Gönderilecek", <QuantityField key="q" value={quantity} onChange={setQuantity} unit={unit} disabled={!canTransfer || pending} />],
            [`${d.toName}'da kalan`, `${num(d.vitrinStock ?? 0)} ${unit}`],
            [`${d.fromName}'de kullanılabilir`, `${num(d.depoAvailable ?? 0)} ${unit}`],
            ["Günlük satış (vitrin)", `${num(d.dailyRate ?? 0)} ${unit}`],
          ]}
        />
      )}
      {card.kind === "olu_stok" && (
        <Facts
          note="İki yol: alıcı bul ya da fiyatı düşür; ikisi de senin onayınla"
          rows={[
            ["Bekleyen", `${num(d.total ?? 0)} ${unit}`],
            ["Son çıkış", d.lastOutOn ? dayText(d.lastOutOn) : "hiç"],
            ...(abilities.finance && d.valueTl !== null && d.valueTl !== undefined ? [["Alış değeri", `${num(Math.round(d.valueTl))} TL`] as [string, React.ReactNode]] : []),
            ["C fiyatı", d.currentPriceC ? `${priceText(d.currentPriceC)} ${currency}` : "girilmemiş"],
            ...(abilities.canLowerPrice && d.currentPriceC ? [["Önerilen C fiyatı", <QuantityField key="p" value={price} onChange={setPrice} unit={currency} disabled={pending} />] as [string, React.ReactNode]] : []),
          ]}
        />
      )}
      {card.kind === "radar" && (
        <div className="rounded-xl border border-sky-200 bg-sky-50 p-3 text-sm leading-relaxed sm:p-4 dark:border-sky-900 dark:bg-sky-950/40">
          <dl className="grid gap-x-4 gap-y-2 sm:grid-cols-[140px_1fr]">
            <dt className="font-medium text-sky-900 dark:text-sky-200">Bizim için anlamı</dt>
            <dd>{abilities.finance ? d.meaning : "Alış fiyatımızla kıyas Finans yetkisiyle görünür."}</dd>
            <dt className="font-medium text-sky-900 dark:text-sky-200">Tek öneri</dt>
            <dd className="font-medium">{d.suggestion}</dd>
            <dt className="font-medium text-sky-900 dark:text-sky-200">Güven</dt>
            <dd>
              {d.confidence ? confidenceLabels[d.confidence] : "belirtilmemiş"}
              {d.remindOn ? ` · ${dayText(d.remindOn)}'ta tekrar bakılır` : ""}
            </dd>
            <dt className="font-medium text-sky-900 dark:text-sky-200">Kaynaklar</dt>
            <dd className="flex flex-col gap-0.5">
              {(d.sources ?? []).map((s) => (
                <a key={s.url} href={s.url} target="_blank" rel="noreferrer" className="truncate underline-offset-4 hover:underline">
                  {s.title || s.url}
                </a>
              ))}
            </dd>
          </dl>
        </div>
      )}

      <ul className="flex flex-wrap gap-x-3 gap-y-1 text-xs">
        {card.checks.map((k) => (
          <li key={k.label} className={cn("flex items-center gap-1", k.ok ? "text-green-600 dark:text-green-400" : "text-amber-600 dark:text-amber-400")}>
            {k.ok ? <Check className="size-3.5" /> : <AlertTriangle className="size-3.5" />}
            {k.label}
          </li>
        ))}
      </ul>

      {card.lesson && (
        <p className="rounded-r-lg border-l-2 border-violet-400 bg-violet-50 px-3 py-2 text-xs leading-relaxed text-violet-950 dark:bg-violet-950/40 dark:text-violet-100">
          <b className="font-semibold">{card.kind === "ders" ? "" : "Neden böyle: "}</b>
          {card.lesson}
        </p>
      )}

      {abilities.canEdit && (
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {asking === "atla" ? (
            <>
              <span className="text-sm font-medium">Neden?</span>
              {(Object.keys(skipReasons) as SkipReason[]).map((r) => (
                <Button key={r} size="sm" variant="outline" disabled={pending} onClick={() => run(() => skipStockCardAction(card.id, r), "Atlandı.")}>
                  {skipReasons[r]}
                </Button>
              ))}
              <Button size="sm" variant="ghost" onClick={() => setAsking(null)}>
                Vazgeç
              </Button>
            </>
          ) : (
            <>
              {card.kind === "alim" && (
                <Primary disabled={pending || !quantity} onClick={() => run(() => addToListAction({ id: card.id, quantity: quantity.replace(",", ".") }), "Alım listesine eklendi.")}>
                  <ListPlus /> Alım listesine ekle
                </Primary>
              )}
              {card.kind === "transfer" &&
                (canTransfer ? (
                  <Primary disabled={pending || !quantity} onClick={() => run(() => approveTransferAction({ id: card.id, quantity: quantity.replace(",", ".") }), "Sevk kaydedildi; ürün yolda.")}>
                    <ArrowLeftRight /> Transferi onayla
                  </Primary>
                ) : (
                  <span className="text-muted-foreground text-xs">{`${d.fromName}'den sevk yetkin yok; Sonra de, yetkili onaylasın.`}</span>
                ))}
              {card.kind === "olu_stok" && (
                <>
                  {abilities.canFindFirms && (
                    <Primary disabled={pending} onClick={() => run(() => findFirmsAction(card.id), "Ürün fırsatları'na gönderildi.", (href) => href && router.push(href))}>
                      <Handshake /> Uygun firmaları bul
                    </Primary>
                  )}
                  {abilities.canLowerPrice && d.currentPriceC && (
                    <Button variant="outline" disabled={pending || !price} onClick={() => run(() => lowerPriceAction({ id: card.id, price }), "C fiyatı düşürüldü.")}>
                      <TrendingDown /> Fiyatı düşür
                    </Button>
                  )}
                  {!abilities.canFindFirms && !(abilities.canLowerPrice && d.currentPriceC) && <span className="text-muted-foreground text-xs">Firma bulmak Müşteri, fiyat düşürmek Finans yetkisi ister.</span>}
                </>
              )}
              {card.kind === "radar" && (
                <Primary disabled={pending} onClick={() => run(() => closeRadarAction({ id: card.id }), d.remindOn ? `${dayText(d.remindOn)}'ta hatırlatılacak.` : "Okundu.")}>
                  <Check /> {d.remindOn ? `Tamam, ${dayText(d.remindOn)}'ta hatırlat` : "Tamam"}
                </Primary>
              )}
              {card.kind === "ders" && (
                <Primary disabled={pending} onClick={() => run(() => markReadAction(card.id), "Okundu.")}>
                  <Check /> Okudum
                </Primary>
              )}
              <Button variant="ghost" disabled={pending} onClick={() => run(() => laterStockCardAction(card.id), "Yarın tekrar gelir.")}>
                Sonra
              </Button>
              <Button variant="ghost" disabled={pending} onClick={() => setAsking("atla")}>
                Atla
              </Button>
              <span className="text-muted-foreground ml-auto hidden text-xs sm:inline">Hiçbir şey sen onaylamadan değişmez</span>
            </>
          )}
        </div>
      )}
    </section>
  );
}

function Primary({ children, ...props }: React.ComponentProps<typeof Button>) {
  return (
    <Button className="bg-green-600 text-white hover:bg-green-600/90 dark:bg-green-500 dark:text-green-950" {...props}>
      {children}
    </Button>
  );
}

function Facts({ note, rows }: { note: string; rows: [string, React.ReactNode][] }) {
  return (
    <div className="bg-muted/40 rounded-xl border p-3 text-sm sm:p-4">
      <div className="text-muted-foreground mb-1.5 text-xs">{note}</div>
      <dl className="divide-y">
        {rows.map(([label, value]) => (
          <div key={label} className="flex items-center justify-between gap-3 py-1.5">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="text-right font-medium tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function QuantityField({ value, onChange, unit, disabled }: { value: string; onChange: (v: string) => void; unit: string; disabled: boolean }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <Input value={value} onChange={(e) => onChange(e.target.value)} inputMode="decimal" disabled={disabled} className="h-8 w-28 text-right tabular-nums" aria-label="Miktar" />
      <span className="text-muted-foreground">{unit}</span>
    </span>
  );
}
