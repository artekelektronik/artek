import { headers } from "next/headers";
import Link from "next/link";
import { connection } from "next/server";
import { Button } from "@artek/ui/components/button";
import { NoAccess } from "@/components/no-access";
import { PanelShell } from "@/components/panel";
import { tlShort } from "@/lib/finance";
import { loadActor } from "@/lib/guard";
import { opportunitiesEnabled } from "@/lib/opportunity-flag";
import { can } from "@/lib/permissions";
import { getDeck } from "@/lib/sales-deck";
import { callOutcomes, deckKindLabels, ofThem, skipReasons, type CallOutcome, type SkipReason } from "@/lib/sales-deck-calc";
import { DeckBoard } from "./deck-board";
import { KarakoyForm } from "./karakoy-form";
import { UndoButton } from "./undo-button";

export const metadata = { title: "Satış | Artek" };

const dayText = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("tr-TR", { day: "numeric", month: "short" });
const timeText = (d: Date) => d.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Istanbul" });
const doneText = (c: { status: string; skipReason: string | null; callOutcome: string | null }) =>
  c.status === "gonderildi"
    ? "gönderildi"
    : c.status === "arandi"
      ? `arandı: ${callOutcomes[(c.callOutcome ?? "cevap_geldi") as CallOutcome].toLocaleLowerCase("tr")}`
      : c.status === "sonra"
        ? "yarına"
        : c.skipReason?.startsWith("sonuc:")
          ? c.skipReason === "sonuc:siparis"
            ? "sipariş oldu"
            : "olmadı"
          : `atlandı: ${(skipReasons[c.skipReason as SkipReason] ?? "").toLocaleLowerCase("tr")}`;

// Satış · Genel bakış: the day's deck. The server deals it; the person looks and presses Gönder.
export default async function SalesDeckPage({ searchParams }: { searchParams: Promise<{ deste?: string }> }) {
  await connection();
  const requestHeaders = await headers();
  const actor = await loadActor(requestHeaders);
  if (!can(actor, "crm.view")) return <NoAccess />;
  const { deste } = await searchParams;
  const d = await getDeck(requestHeaders);
  const firstName = actor.name.split(" ")[0];
  const hour = Number(new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", hour12: false, timeZone: "Europe/Istanbul" }));
  const greeting = hour < 12 ? "Günaydın" : hour < 18 ? "İyi günler" : "İyi akşamlar";
  const streakNote = d.streak.days === 0 ? "bugün bitirirsen seri başlar" : d.streak.todayDone ? `bugün dahil ${d.streak.days}` : `bugün bitirirsen ${d.streak.days + 1}`;

  return (
    <PanelShell
      title="Satış"
      lede={
        d.total === 0 ? (
          <>
            {greeting} {firstName}. Bugün kart yok: bekleyen talep, teklif ya da vakti gelen müşteri bulamadım. Gelen talep olursa gün içinde düşer.
          </>
        ) : (
          <>
            {greeting} {firstName}. Bugün <b>{d.total}</b> kart hazırladım; <b>{ofThem(d.doneToday.length)}</b> bitti. Hepsini sen yazmış gibi hazırladım, sadece bak ve gönder.
          </>
        )
      }
      actions={d.canEdit && <KarakoyForm />}
    >
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[2fr_1fr]">
        <DeckBoard cards={d.open} doneCount={d.doneToday.length} minutesLeft={d.minutesLeft} canEdit={d.canEdit} initialFilter={deste === "telefon" || deste === "yazi" ? deste : "hepsi"} />

        <div className="flex flex-col gap-4">
          <Side title="Bugün bitenler" note={d.doneToday.length ? `${d.doneToday.length} · yanlışsa Geri al` : "0"}>
            {d.doneToday.length === 0 ? (
              <p className="text-muted-foreground text-sm">Henüz yok.</p>
            ) : (
              <ul className="divide-y text-sm">
                {d.doneToday.map((c) => (
                  <li key={c.id} className="flex items-start justify-between gap-3 py-1.5">
                    <span className="min-w-0 truncate">
                      <span className="text-green-600 dark:text-green-400">✓</span> {c.name} <span className="text-muted-foreground">· {deckKindLabels[c.kind].toLocaleLowerCase("tr")}</span>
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

          <Side title="Bu ay desteden çıkan" note="gerçek sonuç">
            <div className="text-2xl font-semibold tracking-tight tabular-nums">
              {d.month.count} sipariş{d.month.amount !== null && d.month.count > 0 ? ` · ${tlShort(d.month.amount)}` : ""}
            </div>
            <p className="text-muted-foreground text-xs">{d.month.names.length ? d.month.names.join(", ") : "Gönderilen ya da aranan karttan sonra 30 gün içinde gelen onaylı fatura burada sayılır."}</p>
            <div className="mt-3 border-t pt-3">
              <div className="text-sm">
                {d.streak.days > 0 ? (
                  <>
                    Deste <b className="tabular-nums">{d.streak.days}</b> iş günüdür her gün bitti
                  </>
                ) : (
                  "Seri henüz başlamadı"
                )}
              </div>
              <p className="text-muted-foreground text-xs">
                {streakNote} · hedef 10, sonra kendine bir şey ısmarla
              </p>
            </div>
          </Side>

          <Side title="Kontrol ettiklerim" note="her kartta">
            <ul className="divide-y text-xs">
              {[
                ["Maliyet altı fiyat", "Fiyat maliyetin altında"],
                ["Rakip / kısıtlı firma", "Daha önce 'Rakip firma' diye kapatılmış"],
                ["Aynı firmaya üst üste yazma", "yazılmış ya da aranmış"],
                ["Stok yetmiyor", "Stok yetmiyor"],
                ["Vadesi geçmiş alacak", "Vadesi geçmiş"],
              ].map(([label, key]) => {
                const n = d.warnings.filter((w) => w.label.includes(key) || key.includes(w.label)).reduce((s, w) => s + w.count, 0);
                return (
                  <li key={label} className="flex justify-between gap-3 py-1.5">
                    <span>{label}</span>
                    <span className={n ? "text-amber-600 dark:text-amber-400" : "text-muted-foreground"}>{n ? `${n} uyarı` : label === "Aynı firmaya üst üste yazma" ? "14 gün kuralı" : "0 uyarı"}</span>
                  </li>
                );
              })}
            </ul>
          </Side>
        </div>
      </div>

      <section className="rounded-xl border border-sky-200 bg-sky-50 p-5 dark:border-sky-900 dark:bg-sky-950/40">
        <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base font-medium text-sky-900 dark:text-sky-200">Haftanın özeti</h2>
          <span className="text-xs text-sky-800/80 dark:text-sky-300/80">
            {dayText(d.week.from)} – {dayText(d.week.to)} · Pazartesi sabahı e-postayla da gelir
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

      <div className="text-muted-foreground flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
        <span>Listeler:</span>
        <Button asChild variant="link" size="sm" className="text-muted-foreground h-auto p-0 text-xs">
          <Link href="/musteriler">Geri kazanılacaklar · {d.links.winBack}</Link>
        </Button>
        <span>·</span>
        <Button asChild variant="link" size="sm" className="text-muted-foreground h-auto p-0 text-xs">
          <Link href="/musteriler/adaylar">Adaylar · {d.links.leads}</Link>
        </Button>
        <span>·</span>
        <Button asChild variant="link" size="sm" className="text-muted-foreground h-auto p-0 text-xs">
          <Link href="/musteriler/talepler">Talepler · {d.links.waiting} bekliyor</Link>
        </Button>
        <span>·</span>
        <Button asChild variant="link" size="sm" className="text-muted-foreground h-auto p-0 text-xs">
          <Link href="/musteriler/bugun">Takipler</Link>
        </Button>
        {opportunitiesEnabled() && (
          <>
            <span>·</span>
            <Button asChild variant="link" size="sm" className="text-muted-foreground h-auto p-0 text-xs">
              <Link href="/musteriler/adaylar/firsatlar">Ürün fırsatları</Link>
            </Button>
          </>
        )}
        <span className="ml-auto">Hiçbir şey sen onaylamadan gitmez.</span>
      </div>
    </PanelShell>
  );
}

function Side({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <section className="bg-card flex flex-col gap-2 rounded-xl border p-4">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-sm font-semibold">{title}</h2>
        {note && <span className="text-muted-foreground text-xs">{note}</span>}
      </div>
      {children}
    </section>
  );
}
