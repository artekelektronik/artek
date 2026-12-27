"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { AlertTriangle, ArrowRight, BadgeCheck, Check, Mail, Tag } from "lucide-react";
import { Button } from "@artek/ui/components/button";
import { Input } from "@artek/ui/components/input";
import { Textarea } from "@artek/ui/components/textarea";
import { cn } from "@artek/ui/lib/utils";
import { toastResult } from "@/components/form-status";
import type { FinanceCardRow } from "@/lib/finance-deck";
import { financeKindLabels, monthName, overdueAfterDays, skipReasons, type FinanceSkipReason } from "@/lib/finance-deck-calc";
import { paymentMethodLabels, type PaymentMethod } from "@/lib/payment-state";
import { mailtoHref } from "@/lib/sales-deck-calc";
import { doneFinanceCardAction, laterFinanceCardAction, paidFinanceCardAction, reopenFinanceCardAction, saveFinanceCardTextAction, saveGoalFromCardAction, sendFinanceCardAction, skipFinanceCardAction } from "./actions";

// The money cards, one at a time with the rest stacked behind; progress above, what comes next below. Every card
// closes with one press; nothing leaves the building from here (Gönder opens the person's own mail app).
export function FinanceDeckBoard({ cards, doneCount, minutesLeft, canEdit, today }: { cards: FinanceCardRow[]; doneCount: number; minutesLeft: number; canEdit: boolean; today: string }) {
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

  function onClosed(id: string, saved: string, undoable: boolean) {
    setClosed((s) => [...s, id]);
    router.refresh();
    toast.success(`${saved} Kart kapatıldı.`, {
      duration: 8000,
      action: undoable
        ? {
            label: "Geri al",
            onClick: async () => {
              if (toastResult(await reopenFinanceCardAction(id), "Kart geri geldi.")) {
                setClosed((s) => s.filter((x) => x !== id));
                router.refresh();
              }
            },
          }
        : undefined,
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
        <span className="text-muted-foreground">{shown.length ? `yaklaşık ${minutes} dakika · yalnızca para işleri` : total ? "bugünlük bitti" : "bugün para işi yok"}</span>
      </div>
      {total > 0 && (
        <div className="flex gap-1.5">
          {Array.from({ length: total }, (_, i) => (
            <span key={i} className={cn("size-2.5 rounded-full", i < done ? "bg-green-500" : i === done && current ? "bg-foreground" : "bg-muted")} />
          ))}
        </div>
      )}

      {current ? (
        <div className="relative mt-4">
          {shown.length > 2 && <div className="bg-card/60 absolute inset-x-7 -top-4 h-full rounded-2xl border" />}
          {shown.length > 1 && <div className="bg-card/80 absolute inset-x-3.5 -top-2 h-full rounded-2xl border" />}
          <Card key={current.id} card={current} index={done + 1} canEdit={canEdit} today={today} onClosed={onClosed} />
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed p-8 text-center">
          <p className="text-lg font-medium">{total ? "Para işleri bitti." : "Bugün para işi yok."}</p>
          <p className="text-muted-foreground mt-1 text-sm">Vadesi geçen fatura, kur sıçraması, büyük fatura ya da ay kapanışı olunca kart düşer; ayın gidişatı saparsa erken söylerim.</p>
        </div>
      )}

      {shown.length > 1 && (
        <div className="bg-card rounded-xl border px-4 py-3">
          <div className="mb-1 flex items-baseline justify-between gap-3">
            <b className="text-sm">Destede sırada</b>
            <span className="text-muted-foreground text-xs">önce ay, sonra alacak, sonra fiyat</span>
          </div>
          <ul className="divide-y text-sm">
            {shown.slice(1).map((c, i) => (
              <li key={c.id} className="flex items-center justify-between gap-3 py-2">
                <span className="flex min-w-0 items-center gap-2">
                  <span className="bg-muted text-muted-foreground shrink-0 rounded-full px-2 text-xs tabular-nums">{done + i + 2}</span>
                  <span className="truncate">
                    <span className="font-medium">{c.name}</span>
                    <span className="text-muted-foreground"> · {financeKindLabels[c.kind].toLocaleLowerCase("tr")}</span>
                  </span>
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

type Asking = "atla" | "odendi" | null;
type Closer = (id: string, saved: string, undoable: boolean) => void;

function Card({ card, index, canEdit, today, onClosed }: { card: FinanceCardRow; index: number; canEdit: boolean; today: string; onClosed: Closer }) {
  const [editing, setEditing] = useState(false);
  const [subject, setSubject] = useState(card.subject ?? "");
  const [body, setBody] = useState(card.body ?? "");
  const [asking, setAsking] = useState<Asking>(null);
  const [pending, start] = useTransition();
  const p = card.data.proposal;
  const [goal, setGoal] = useState({ revenue: p ? String(p.revenue) : "", coverage: p ? String(p.coverage).replace(".", ",") : "", margin: p ? String(p.margin) : "", trafoUnits: p?.trafoUnits ? String(p.trafoUnits) : "" });
  const [paid, setPaid] = useState({ paidOn: today, amount: card.data.amount ? String(Math.round(card.data.amount * 100) / 100) : "", method: "havale" as PaymentMethod });

  const run = (work: () => Promise<Awaited<ReturnType<typeof sendFinanceCardAction>>>, saved: string, undoable = true) =>
    start(async () => {
      if (toastResult(await work())) onClosed(card.id, saved, undoable);
    });

  function send() {
    // The mail app opens from the click itself; the card is marked afterwards.
    window.location.href = mailtoHref(card.to, subject, body);
    run(() => sendFinanceCardAction({ id: card.id, subject, body }), "Gönderildi olarak işaretlendi.");
  }
  function save() {
    start(async () => {
      if (toastResult(await saveFinanceCardTextAction({ id: card.id, subject, body }), "Metin kaydedildi.")) setEditing(false);
    });
  }

  const green = "bg-green-600 text-white hover:bg-green-600/90 dark:bg-green-500 dark:text-green-950";
  const sentences = card.data.sentences ?? [];

  return (
    <section className="bg-card relative flex flex-col gap-3 rounded-2xl border p-4 shadow-sm sm:p-6">
      <div className="text-muted-foreground flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs">
        <span>
          Kart {index} · {financeKindLabels[card.kind]}
        </span>
        <span className="text-foreground font-medium">{card.name}</span>
      </div>
      <h2 className="text-xl font-semibold tracking-tight">{card.title}</h2>
      <p className="text-sm leading-relaxed">{card.why}</p>

      {card.kind === "tahsilat" &&
        (editing ? (
          <div className="flex flex-col gap-2">
            <Input value={subject} onChange={(e) => setSubject(e.target.value)} aria-label="Konu" />
            <Textarea value={body} onChange={(e) => setBody(e.target.value)} rows={8} aria-label="Metin" />
            <div className="flex gap-2">
              <Button size="sm" onClick={save} disabled={pending}>
                Kaydet
              </Button>
              <Button size="sm" variant="outline" onClick={() => setEditing(false)}>
                Vazgeç
              </Button>
            </div>
          </div>
        ) : (
          <div className="bg-muted/40 rounded-xl border p-3 text-sm leading-relaxed sm:p-4">
            <div className="text-muted-foreground mb-1.5 text-xs">
              Kime: {card.to ?? "adres yok"} · Konu: {subject}
            </div>
            <p className="whitespace-pre-line">{body}</p>
          </div>
        ))}

      {sentences.length > 0 && (
        <ul className="bg-muted/40 flex flex-col gap-1 rounded-xl border p-3 text-sm leading-relaxed sm:p-4">
          {sentences.map((s) => (
            <li key={s} className={s.startsWith("Öneri:") ? "font-medium" : undefined}>
              {s}
            </li>
          ))}
        </ul>
      )}

      {card.kind === "ay_kapanisi" && p && (
        <div className="rounded-xl border border-sky-200 bg-sky-50 p-3 text-sm dark:border-sky-900 dark:bg-sky-950/40 sm:p-4">
          <div className="mb-2 flex items-baseline justify-between gap-3">
            <b className="text-sky-900 dark:text-sky-200">{monthName(p.month)} için önerim</b>
            <span className="text-xs text-sky-800/80 dark:text-sky-300/80">değiştirip kaydedebilirsin</span>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {(
              [
                ["revenue", "Ciro (TL)"],
                ["coverage", "Karşılama (×)"],
                ["margin", "Marj (%)"],
                ["trafoUnits", "Özel trafo (adet)"],
              ] as const
            ).map(([k, label]) => (
              <label key={k} className="flex flex-col gap-1 text-xs">
                <span className="text-muted-foreground">{label}</span>
                <Input value={goal[k]} onChange={(e) => setGoal({ ...goal, [k]: e.target.value })} disabled={!canEdit} inputMode="decimal" className="bg-background h-8 text-sm" />
              </label>
            ))}
          </div>
          <ul className="mt-2 flex flex-col gap-0.5 text-xs text-sky-900/80 dark:text-sky-200/80">
            {p.why.map((w) => (
              <li key={w}>· {w}</li>
            ))}
          </ul>
        </div>
      )}

      {card.kind === "kur" && card.body && (
        <div className="bg-muted/40 rounded-xl border p-3 text-sm leading-relaxed sm:p-4">
          <div className="text-muted-foreground mb-1.5 text-xs">Maliyete yaklaşan ürünler · öneri = bugünkü maliyet + %30, yukarı yuvarlanmış</div>
          <p className="whitespace-pre-line tabular-nums">{card.body}</p>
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

      {canEdit && (
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {asking === "atla" ? (
            <Choice label="Neden?" onBack={() => setAsking(null)}>
              {(Object.keys(skipReasons) as FinanceSkipReason[]).map((r) => (
                <Button key={r} size="sm" variant="outline" disabled={pending} onClick={() => run(() => skipFinanceCardAction(card.id, r), "Atlandı.")}>
                  {skipReasons[r]}
                </Button>
              ))}
            </Choice>
          ) : asking === "odendi" ? (
            <div className="flex w-full flex-wrap items-end gap-2">
              <label className="flex flex-col gap-1 text-xs">
                <span className="text-muted-foreground">Ödeme tarihi</span>
                <Input type="date" value={paid.paidOn} max={today} onChange={(e) => setPaid({ ...paid, paidOn: e.target.value })} className="h-8 text-sm" />
              </label>
              <label className="flex flex-col gap-1 text-xs">
                <span className="text-muted-foreground">Tutar (KDV dahil)</span>
                <Input value={paid.amount} onChange={(e) => setPaid({ ...paid, amount: e.target.value })} inputMode="decimal" className="h-8 w-36 text-sm" />
              </label>
              <label className="flex flex-col gap-1 text-xs">
                <span className="text-muted-foreground">Nasıl</span>
                <select value={paid.method} onChange={(e) => setPaid({ ...paid, method: e.target.value as PaymentMethod })} className="border-input bg-background h-8 rounded-md border px-2 text-sm">
                  {(Object.keys(paymentMethodLabels) as PaymentMethod[]).map((m) => (
                    <option key={m} value={m}>
                      {paymentMethodLabels[m]}
                    </option>
                  ))}
                </select>
              </label>
              <Button size="sm" className={green} disabled={pending} onClick={() => run(() => paidFinanceCardAction({ id: card.id, ...paid, note: "" }), "Ödeme faturaya işlendi.", false)}>
                <BadgeCheck /> Kaydet
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setAsking(null)}>
                Vazgeç
              </Button>
            </div>
          ) : (
            <>
              {card.kind === "tahsilat" && (
                <>
                  <Button className={green} disabled={pending || editing || !card.to} onClick={send}>
                    <Mail /> Gönder
                  </Button>
                  <Button variant="outline" disabled={pending || editing} onClick={() => setEditing(true)}>
                    Düzenle
                  </Button>
                  <Button variant="outline" disabled={pending || editing} onClick={() => setAsking("odendi")}>
                    <BadgeCheck /> Ödendi
                  </Button>
                </>
              )}
              {card.kind === "ay_kapanisi" && p && (
                <>
                  <Button className={green} disabled={pending} onClick={() => run(() => saveGoalFromCardAction({ id: card.id, ...goal, growth: "", receivables: "" }), `${monthName(p.month)} hedefi kaydedildi.`, false)}>
                    <Check /> Hedefi kaydet
                  </Button>
                  <Button asChild variant="outline">
                    <Link href={`/finans/hedefler?ay=${p.month}`}>Hedefler&apos;de düzenle</Link>
                  </Button>
                </>
              )}
              {card.kind === "gidisat" && (
                <>
                  <Button asChild className={green}>
                    <Link href="/satis">
                      Satış destesine git <ArrowRight />
                    </Link>
                  </Button>
                  <Button variant="outline" disabled={pending} onClick={() => run(() => doneFinanceCardAction(card.id), "Okundu.")}>
                    Okudum
                  </Button>
                </>
              )}
              {card.kind === "kur" && (
                <>
                  <Button asChild className={green}>
                    <Link href="/urunler" target="_blank">
                      <Tag /> Ürünler&apos;i aç
                    </Link>
                  </Button>
                  <Button variant="outline" disabled={pending} onClick={() => run(() => doneFinanceCardAction(card.id), "Fiyatlara bakıldı olarak işaretlendi.")}>
                    Fiyatlara baktım
                  </Button>
                </>
              )}
              {card.kind === "buyuk_fatura" && (
                <Button className={green} disabled={pending} onClick={() => run(() => doneFinanceCardAction(card.id), "Okundu.")}>
                  <Check /> Okudum
                </Button>
              )}
              <Button variant="ghost" disabled={pending} onClick={() => run(() => laterFinanceCardAction(card.id), "Yarın tekrar gelir.")}>
                Sonra
              </Button>
              <Button variant="ghost" disabled={pending} onClick={() => setAsking("atla")}>
                Atla
              </Button>
              {card.kind === "tahsilat" && <span className="text-muted-foreground ml-auto hidden text-xs sm:inline">Gönder → e-posta uygulamanda açılır, sen yollarsın</span>}
            </>
          )}
        </div>
      )}

      {card.kind === "tahsilat" && (
        <details className="text-muted-foreground text-xs">
          <summary className="cursor-pointer">Vade neden {overdueAfterDays} gün?</summary>
          <p className="mt-1 leading-relaxed">
            Faturaların üstünde vade yazmıyor; sektörde yaygın olan {overdueAfterDays} günü vade sayıyorum. Ödeme girilmediyse para gelmemiş kabul ediyorum: bankaya baktığında gelmişse Ödendi de, faturaya işlenir. Aynı firmaya 14 günde bir kez yazdırırım.
          </p>
        </details>
      )}
      {card.kind === "ay_kapanisi" && (
        <details className="text-muted-foreground text-xs">
          <summary className="cursor-pointer">Öneriyi nasıl hesapladım?</summary>
          <p className="mt-1 leading-relaxed">Son üç ayın ortalama cirosunun %10 üstü ile giderleri %20 aşan tutarın büyüğü, 50 bine yuvarlanmış. Karşılama hedefi ciro ÷ gider, en çok 1,5. Marj son ayların ortalaması, en az %30. Trafo adedi ortalamanın %20 üstü. Sen ve Adnan Bey son sözü söylersiniz.</p>
        </details>
      )}
      {card.customerId && (
        <Link href={`/musteriler?secili=${card.customerId}`} className="text-muted-foreground absolute right-4 bottom-2 text-[11px] underline-offset-4 hover:underline sm:right-6">
          müşteri kartı
        </Link>
      )}
    </section>
  );
}

function Choice({ label, onBack, children }: { label: string; onBack: () => void; children: React.ReactNode }) {
  return (
    <>
      <span className="text-sm font-medium">{label}</span>
      {children}
      <Button size="sm" variant="ghost" onClick={onBack}>
        Vazgeç
      </Button>
    </>
  );
}
