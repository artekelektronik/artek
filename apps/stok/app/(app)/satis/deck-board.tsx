"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore, useTransition } from "react";
import { toast } from "sonner";
import { AlertTriangle, Check, Mail, Phone } from "lucide-react";
import { Button } from "@artek/ui/components/button";
import { Input } from "@artek/ui/components/input";
import { Textarea } from "@artek/ui/components/textarea";
import { cn } from "@artek/ui/lib/utils";
import { toastResult } from "@/components/form-status";
import type { DeckCardRow } from "@/lib/sales-deck";
import { callOutcomes, deckKindLabels, mailtoHref, quoteOutcomeLabels, skipReasons, type CallOutcome, type DeckOwner, type SkipReason } from "@/lib/sales-deck-calc";
import { calledCardAction, laterCardAction, quoteOutcomeAction, reopenCardAction, saveCardTextAction, sendCardAction, skipCardAction } from "./actions";

type Filter = "hepsi" | DeckOwner;
const narrowQuery = "(max-width: 639px)";
const subscribeNarrow = (onChange: () => void) => {
  const m = window.matchMedia(narrowQuery);
  m.addEventListener("change", onChange);
  return () => m.removeEventListener("change", onChange);
};
const ownerLabels: Record<DeckOwner, string> = { yazi: "Yazı", telefon: "Telefon" };

// One card at a time with the rest stacked behind it; progress, dots and minutes above; what comes next below.
// On a phone the Telefon cards come first: that is Mehmet Ali's deck.
export function DeckBoard({ cards, doneCount, minutesLeft, canEdit, initialFilter }: { cards: DeckCardRow[]; doneCount: number; minutesLeft: number; canEdit: boolean; initialFilter: Filter }) {
  const router = useRouter();
  const [picked, setFilter] = useState<Filter | null>(null);
  const [closed, setClosed] = useState<string[]>([]); // closed here, until the page re-reads
  const [seen, setSeen] = useState(cards);
  if (seen !== cards) {
    // The page re-read: the server's list rules again, so a card taken back from "Bugün bitenler" shows at once.
    setSeen(cards);
    setClosed([]);
  }
  const narrow = useSyncExternalStore(subscribeNarrow, () => window.matchMedia(narrowQuery).matches, () => false);
  const filter: Filter = picked ?? (initialFilter !== "hepsi" ? initialFilter : narrow && cards.some((c) => c.owner === "telefon") ? "telefon" : "hepsi");

  const closedHere = cards.filter((c) => closed.includes(c.id));
  const shown = cards.filter((c) => !closed.includes(c.id) && (filter === "hepsi" || c.owner === filter));
  const total = doneCount + cards.length;
  const done = doneCount + closedHere.length;
  const current = shown[0];
  const minutes = Math.max(0, minutesLeft - closedHere.reduce((s, c) => s + c.minutes, 0));
  const other = (o: DeckOwner) => cards.filter((c) => !closed.includes(c.id) && c.owner === o);

  // A closed card can be taken back for a few seconds from the toast, and all day from "Bugün bitenler".
  function onClosed(id: string, saved: string) {
    setClosed((s) => [...s, id]);
    router.refresh();
    toast.success(`${saved} Kart kapatıldı.`, {
      duration: 8000,
      action: {
        label: "Geri al",
        onClick: async () => {
          if (toastResult(await reopenCardAction(id), "Kart geri geldi.")) {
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
        <Segmented value={filter} onChange={setFilter} counts={{ yazi: other("yazi").length, telefon: other("telefon").length }} />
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
          <Card key={current.id} card={current} index={done + 1} canEdit={canEdit} onClosed={onClosed} />
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed p-8 text-center">
          <p className="text-lg font-medium">{cards.length && filter !== "hepsi" ? `${ownerLabels[filter]} destesi bitti.` : "Deste bitti."}</p>
          <p className="text-muted-foreground mt-1 text-sm">{cards.length && filter !== "hepsi" ? "Diğer kartlar öbür destede." : "Yarın sabah yenisi hazır; gelen talep olursa gün içinde düşer."}</p>
        </div>
      )}

      {shown.length > 1 && (
        <div className="bg-card rounded-xl border px-4 py-3">
          <div className="mb-1 flex items-baseline justify-between gap-3">
            <b className="text-sm">Destede sırada</b>
            <span className="text-muted-foreground text-xs">önce bizde bekleyenler, sonra fırsatlar</span>
          </div>
          <ul className="divide-y text-sm">
            {shown.slice(1).map((c, i) => (
              <li key={c.id} className="flex items-center justify-between gap-3 py-2">
                <span className="flex min-w-0 items-center gap-2">
                  <span className="bg-muted text-muted-foreground shrink-0 rounded-full px-2 text-xs tabular-nums">{done + i + 2}</span>
                  <span className="truncate">
                    <span className="font-medium">{c.name}</span>
                    <span className="text-muted-foreground"> · {deckKindLabels[c.kind].toLocaleLowerCase("tr")}</span>
                  </span>
                </span>
                <span className="text-muted-foreground shrink-0 text-xs">{c.owner === "telefon" ? "telefon" : "hazır"}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {filter !== "hepsi" && other(filter === "yazi" ? "telefon" : "yazi").length > 0 && (
        <p className="text-muted-foreground text-xs">
          {filter === "yazi" ? "Telefon" : "Yazı"} destesinde {other(filter === "yazi" ? "telefon" : "yazi").length} kart var:{" "}
          {other(filter === "yazi" ? "telefon" : "yazi")
            .map((c) => c.name)
            .join(", ")}
          .
        </p>
      )}
    </div>
  );
}

function Segmented({ value, onChange, counts }: { value: Filter; onChange: (f: Filter) => void; counts: Record<DeckOwner, number> }) {
  const items: [Filter, string][] = [
    ["hepsi", "Hepsi"],
    ["yazi", `Yazı ${counts.yazi}`],
    ["telefon", `Telefon ${counts.telefon}`],
  ];
  return (
    <div className="ml-auto inline-flex overflow-hidden rounded-md border text-xs">
      {items.map(([f, label]) => (
        <button key={f} type="button" onClick={() => onChange(f)} className={cn("px-2.5 py-1 transition-colors", value === f ? "bg-foreground text-background" : "text-muted-foreground hover:bg-muted/50")}>
          {label}
        </button>
      ))}
    </div>
  );
}

type Asking = "atla" | "aradim" | "sonuc" | null;

function Card({ card, index, canEdit, onClosed }: { card: DeckCardRow; index: number; canEdit: boolean; onClosed: (id: string, saved: string) => void }) {
  const [editing, setEditing] = useState(false);
  const [subject, setSubject] = useState(card.subject ?? "");
  const [body, setBody] = useState(card.body ?? "");
  const [asking, setAsking] = useState<Asking>(null);
  const [pending, start] = useTransition();
  const phone = card.owner === "telefon";

  const run = (work: () => Promise<Awaited<ReturnType<typeof sendCardAction>>>, saved: string) =>
    start(async () => {
      if (toastResult(await work())) onClosed(card.id, saved);
    });

  function send() {
    // The mail app opens from the click itself; the card is marked afterwards. Nothing leaves from here.
    window.location.href = mailtoHref(card.to, subject, body);
    run(() => sendCardAction({ id: card.id, subject, body }), "Gönderildi olarak işaretlendi.");
  }
  function save() {
    start(async () => {
      if (toastResult(await saveCardTextAction({ id: card.id, subject, body }), "Metin kaydedildi.")) setEditing(false);
    });
  }

  return (
    <section className="bg-card relative flex flex-col gap-3 rounded-2xl border p-4 shadow-sm sm:p-6">
      <div className="text-muted-foreground flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs">
        <span>
          Kart {index} · {deckKindLabels[card.kind]}
        </span>
        <span className="flex items-center gap-1.5">
          {phone ? <Phone className="size-3.5" /> : <Mail className="size-3.5" />}
          <span className="text-foreground font-medium">{card.name}</span>
          <span>· {ownerLabels[card.owner].toLocaleLowerCase("tr")}</span>
        </span>
      </div>
      <h2 className="text-xl font-semibold tracking-tight">{card.title}</h2>
      <p className="text-sm leading-relaxed">{card.why}</p>

      {editing ? (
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
            {phone ? (
              <>
                Ara:{" "}
                <a href={`tel:${(card.to ?? "").replace(/\s/g, "")}`} className="text-foreground font-medium underline-offset-4 hover:underline">
                  {card.to ?? "numara yok"}
                </a>{" "}
                · Konuşma notu
              </>
            ) : (
              <>
                Kime: {card.to ?? "adres yok"} · Konu: {subject}
              </>
            )}
          </div>
          <p className="whitespace-pre-line">{body}</p>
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
              {(Object.keys(skipReasons) as SkipReason[]).map((r) => (
                <Button key={r} size="sm" variant="outline" disabled={pending} onClick={() => run(() => skipCardAction(card.id, r), "Atlandı.")}>
                  {skipReasons[r]}
                </Button>
              ))}
            </Choice>
          ) : asking === "aradim" ? (
            <Choice label="Ne oldu?" onBack={() => setAsking(null)}>
              {(Object.keys(callOutcomes) as CallOutcome[]).map((o) => (
                <Button key={o} size="sm" variant="outline" disabled={pending} onClick={() => run(() => calledCardAction(card.id, o), "Arama kaydedildi.")}>
                  {callOutcomes[o]}
                </Button>
              ))}
            </Choice>
          ) : asking === "sonuc" ? (
            <Choice label="Teklif ne oldu?" onBack={() => setAsking(null)}>
              {(["siparis", "olmadi"] as const).map((o) => (
                <Button key={o} size="sm" variant="outline" disabled={pending} onClick={() => run(() => quoteOutcomeAction(card.id, o), "Teklif sonucu yazıldı.")}>
                  {quoteOutcomeLabels[o]}
                </Button>
              ))}
            </Choice>
          ) : (
            <>
              {phone ? (
                <Button className="bg-green-600 text-white hover:bg-green-600/90 dark:bg-green-500 dark:text-green-950" disabled={pending} onClick={() => setAsking("aradim")}>
                  <Phone /> Aradım
                </Button>
              ) : (
                <>
                  <Button className="bg-green-600 text-white hover:bg-green-600/90 dark:bg-green-500 dark:text-green-950" disabled={pending || editing || !card.to} onClick={send}>
                    <Mail /> Gönder
                  </Button>
                  <Button variant="outline" disabled={pending || editing} onClick={() => setEditing(true)}>
                    Düzenle
                  </Button>
                </>
              )}
              <Button variant="ghost" disabled={pending} onClick={() => run(() => laterCardAction(card.id), "Yarın tekrar gelir.")}>
                Sonra
              </Button>
              <Button variant="ghost" disabled={pending} onClick={() => setAsking("atla")}>
                Atla
              </Button>
              {card.kind === "teklif" && (
                <Button variant="ghost" size="sm" className="text-muted-foreground" disabled={pending} onClick={() => setAsking("sonuc")}>
                  Sipariş oldu / olmadı
                </Button>
              )}
              {!phone && <span className="text-muted-foreground ml-auto hidden text-xs sm:inline">Gönder → e-posta uygulamanda açılır, sen yollarsın</span>}
            </>
          )}
        </div>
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
