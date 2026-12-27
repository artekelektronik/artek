import { headers } from "next/headers";
import Link from "next/link";
import { connection } from "next/server";
import { ArrowRight, Table2 } from "lucide-react";
import { Button } from "@artek/ui/components/button";
import { cn } from "@artek/ui/lib/utils";
import { NoAccess } from "@/components/no-access";
import { PanelShell } from "@/components/panel";
import { reachedFrom } from "@/components/screens";
import { fillRecurringExpenses } from "@/lib/expenses";
import { monthLabel, pct, tlShort } from "@/lib/finance-calc";
import { getFinanceDeck } from "@/lib/finance-deck";
import { coverageNote, financeKindLabels, lineLabels, monthName, skipReasons, times, type FinanceSkipReason, type Line } from "@/lib/finance-deck-calc";
import { loadActor } from "@/lib/guard";
import type { PeriodParams } from "@/lib/period";
import { can } from "@/lib/permissions";
import { ofThem } from "@/lib/sales-deck-calc";
import { istanbulDate } from "@/lib/time";
import { FinanceDeckBoard } from "./finance-deck-board";
import { Numbers } from "./numbers";
import { UndoButton } from "./undo-button";

export const metadata = { title: "Finans | Artek" };

const dayText = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("tr-TR", { day: "numeric", month: "short" });
const timeText = (d: Date) => d.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Istanbul" });
const outcomeText: Record<string, string> = { odendi: "ödendi, faturaya işlendi", hedef: "hedef kaydedildi", okundu: "okundu", fiyatlar: "fiyatlara bakıldı" };
const doneText = (c: { status: string; outcome: string | null }) =>
  c.status === "gonderildi" ? "gönderildi" : c.status === "sonra" ? "yarına" : c.status === "atlandi" ? `atlandı: ${(skipReasons[c.outcome as FinanceSkipReason] ?? "").toLocaleLowerCase("tr")}` : (outcomeText[c.outcome ?? ""] ?? "yapıldı");

// Finans · Genel bakış: where the month stands, in one sentence; then the day's money cards. The figures the page
// used to open with are whole behind "Rakamlar".
export default async function FinancePage({ searchParams }: { searchParams: Promise<PeriodParams & { grafik?: string; rakamlar?: string }> }) {
  await connection();
  const requestHeaders = await headers();
  const actor = await loadActor(requestHeaders);
  if (!can(actor, "finance.view")) return <NoAccess />;
  const today = istanbulDate(new Date());
  const params = await searchParams;
  await fillRecurringExpenses(today);
  const d = await getFinanceDeck(requestHeaders);
  const firstName = actor.name.split(" ")[0];
  const hour = Number(new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", hour12: false, timeZone: "Europe/Istanbul" }));
  const greeting = hour < 12 ? "Günaydın" : hour < 18 ? "İyi günler" : "İyi akşamlar";
  const numbersOpen = params.rakamlar === "1";
  const s = d.status;
  const expectedShare = s.goal && s.expectedByToday ? Math.min(100, (s.expectedByToday / s.goal) * 100) : null;
  const doneShare = s.pct === null ? 0 : Math.min(100, s.pct * 100);
  const behind = s.pace !== null && s.pace < 0.7;
  const lineOrder: Line[] = d.lines.ticaret.sales >= d.lines.uretim.sales ? ["ticaret", "uretim"] : ["uretim", "ticaret"];

  return (
    <PanelShell
      title="Finans"
      lede={
        d.total === 0 ? (
          <>
            {greeting} {firstName}. Bugün para işi yok; ayın durumu aşağıda. Vade geçince, kur zıplayınca, büyük fatura kesilince ya da ay kapanınca kart düşer.
          </>
        ) : (
          <>
            {greeting} {firstName}. Bugün <b>{d.total}</b> para işi hazırladım; <b>{ofThem(d.doneToday.length)}</b> bitti. Satış kartları Satış destesinde, burada yalnızca para.
          </>
        )
      }
    >
      <section className={cn("rounded-2xl border p-5 sm:p-6", behind ? "border-amber-300 bg-amber-50/60 dark:border-amber-900 dark:bg-amber-950/30" : "bg-card")}>
        <div className="text-muted-foreground mb-1 flex flex-wrap items-baseline justify-between gap-2 text-xs">
          <span>{monthLabel(s.month)} nerede?</span>
          <span>
            {s.workingDaysPassed}. iş günü · {s.workingDaysLeft} iş günü kaldı
          </span>
        </div>
        <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">{d.headline}</h2>
        {d.detail && <p className="text-muted-foreground mt-2 max-w-3xl text-sm leading-relaxed">{d.detail}</p>}
        {s.goal !== null && (
          <div className="relative mt-4">
            <div className="bg-muted h-3 overflow-hidden rounded-full">
              <div className={cn("h-full rounded-full transition-[width]", behind ? "bg-amber-500" : "bg-green-500")} style={{ width: `${doneShare}%` }} />
            </div>
            {expectedShare !== null && (
              <div className="absolute -top-1 bottom-0 flex flex-col items-center" style={{ left: `${expectedShare}%` }} title="bugün olmalıydı">
                <div className="bg-foreground h-5 w-0.5 rounded" />
              </div>
            )}
            <div className="text-muted-foreground mt-1 flex justify-between text-[11px]">
              <span>{tlShort(s.revenue)}</span>
              {expectedShare !== null && <span>bugün olmalıydı: {tlShort(s.expectedByToday ?? 0)}</span>}
              <span>hedef {tlShort(s.goal)}</span>
            </div>
          </div>
        )}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t pt-4 text-sm">
          <p className="max-w-3xl leading-relaxed">
            <b>Açığı kapatmak için:</b> {d.gap}
          </p>
          <Button asChild size="sm" variant="outline">
            <Link href="/satis">
              Satış destesine git <ArrowRight />
            </Link>
          </Button>
        </div>
        {d.goalByDefault && (
          <p className="text-muted-foreground mt-2 text-xs">
            Bu aya hedef girilmediği için varsayılanı ({tlShort(1_500_000)}) kullandım.{" "}
            <Link href={`/finans/hedefler?ay=${s.month}`} className="text-foreground underline underline-offset-4">
              Hedefler
            </Link>
          </p>
        )}
      </section>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[2fr_1fr]">
        <FinanceDeckBoard cards={d.open} doneCount={d.doneToday.length} minutesLeft={d.minutesLeft} canEdit={d.canEdit} today={d.today} />

        <div className="flex flex-col gap-4">
          <Side title="Bu ay" note={monthLabel(s.month)}>
            <dl className="grid grid-cols-3 gap-2 text-center">
              <Figure label="Karşılama" value={times(d.month.coverage)} note={d.month.coverageGoal ? `hedef ${times(d.month.coverageGoal)}` : "hedef yok"} ok={d.month.coverage !== null && d.month.coverageGoal !== null ? d.month.coverage >= d.month.coverageGoal : null} />
              <Figure label="Marj" value={d.month.margin === null ? "—" : pct(d.month.margin / 100)} note={d.month.marginGoal ? `hedef %${d.month.marginGoal}` : "hedef yok"} ok={d.month.margin !== null && d.month.marginGoal !== null ? d.month.margin >= d.month.marginGoal : null} />
              <Figure label="Özel trafo" value={`${d.month.trafo} adet`} note={d.month.trafoGoal ? `hedef ${d.month.trafoGoal}` : "hedef yok"} ok={d.month.trafoGoal ? d.month.trafo >= d.month.trafoGoal : null} />
            </dl>
            <p className="text-muted-foreground text-xs">
              Karşılama = ciro ÷ gider; gider bu ay {tlShort(d.month.expenses)}.{d.month.previousCoverage !== null ? ` Geçen ay ${times(d.month.previousCoverage)}.` : ""}
            </p>
            <details className="text-muted-foreground text-xs">
              <summary className="cursor-pointer">Karşılama oranı nedir, neden 1,5×?</summary>
              <p className="mt-1 leading-relaxed">Satışın gideri kaç kez ödediği. 1× başabaş: para giriyor, kâr yok. 1,5× ile satılan malın maliyeti, KDV ve kredi taksiti ödendikten sonra elde para kalır. Marj = brüt kâr ÷ maliyeti bilinen satış.</p>
            </details>
          </Side>

          <Side title="Hangi hat ne taşıyor?" note="kendi giderini karşılıyor mu">
            <ul className="flex flex-col gap-3">
              {lineOrder.map((l) => {
                const c = d.lines[l];
                const ok = c.coverage !== null && c.coverage >= 1;
                return (
                  <li key={l} className="text-sm">
                    <div className="flex items-baseline justify-between gap-3">
                      <span>
                        <b>{lineLabels[l].name}</b> <span className="text-muted-foreground text-xs">({lineLabels[l].what})</span>
                      </span>
                      <span className={cn("font-semibold tabular-nums", c.coverage === null ? "text-muted-foreground" : ok ? "text-green-600 dark:text-green-400" : "text-amber-600 dark:text-amber-400")}>{times(c.coverage)}</span>
                    </div>
                    <p className="text-muted-foreground text-xs">{coverageNote(l, c)}</p>
                  </li>
                );
              })}
            </ul>
            <details className="text-muted-foreground text-xs">
              <summary className="cursor-pointer">Ortak gider nasıl bölündü?</summary>
              <p className="mt-1 leading-relaxed">Açıklamasında Karaköy, mağaza ya da dükkan geçen gider Ticaret&apos;e; Çekmeköy, imalathane, atölye, üretim ya da işçilik geçen gider Üretim&apos;e. Kalan ortak gider (maaş, faiz, muhasebe…) bu ay {tlShort(d.lines.shared)}; iki hatta satış payına göre bölündü. Üretim = Özel trafo satışları, Ticaret = geri kalan.</p>
            </details>
          </Side>

          <Side title="Desteden çıkan" note="gerçek sonuç, bu ay">
            <div className="text-2xl font-semibold tracking-tight tabular-nums">{d.results.collected ? tlShort(d.results.collected) : "0 TL"}</div>
            <p className="text-muted-foreground text-xs">
              {d.results.remindersSent || d.results.remindersPaid
                ? `${d.results.remindersSent} hatırlatma gönderildi; ${d.results.remindersPaid} fatura ödendi${d.results.paidNames.length ? ` (${d.results.paidNames.join(", ")})` : ""}.`
                : "Hatırlatma gönderilen faturaya sonradan giren ödeme burada sayılır."}
              {d.results.kurCards ? ` Kur kartından sonra ${d.results.pricesTouched} ürünün fiyatı güncellendi.` : ""}
            </p>
            <div className="mt-3 border-t pt-3 text-sm">
              {d.streak.weeks > 0 ? (
                <>
                  Deste <b className="tabular-nums">{d.streak.weeks}</b> haftadır boş bırakılmadı
                </>
              ) : (
                "Seri henüz başlamadı"
              )}
              <p className="text-muted-foreground text-xs">{d.streak.thisWeekDone ? "bu hafta dahil" : "bu haftanın kartları bitince sayılır"} · hedef 8 hafta</p>
            </div>
          </Side>

          <Side title="Bugün bitenler" note={d.doneToday.length ? `${d.doneToday.length} · yanlışsa Geri al` : "0"}>
            {d.doneToday.length === 0 ? (
              <p className="text-muted-foreground text-sm">Henüz yok.</p>
            ) : (
              <ul className="divide-y text-sm">
                {d.doneToday.map((c) => (
                  <li key={c.id} className="flex items-start justify-between gap-3 py-1.5">
                    <span className="min-w-0 truncate">
                      <span className="text-green-600 dark:text-green-400">✓</span> {c.name} <span className="text-muted-foreground">· {financeKindLabels[c.kind].toLocaleLowerCase("tr")}</span>
                    </span>
                    <span className="text-muted-foreground flex shrink-0 items-center gap-2 text-xs">
                      {doneText(c)}, {timeText(c.decidedAt!)}
                      {d.canEdit && c.outcome !== "odendi" && c.outcome !== "hedef" && <UndoButton id={c.id} />}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Side>

          <Side title="Kontrol ettiklerim" note="her kartta">
            <ul className="divide-y text-xs">
              {[
                ["Vadesi geçen alacak", d.overdue.count ? `${d.overdue.count} fatura · ${tlShort(d.overdue.amount)}${d.overdue.inDeck < d.overdue.count ? ` · ${d.overdue.count - d.overdue.inDeck} tanesine yazacak adres yok ya da sırada` : ""}` : "yok"],
                ["Aynı firmaya üst üste yazma", "14 gün kuralı"],
                ["Fiyat maliyetin altında", d.warnings.filter((w) => w.label.includes("maliyete yaklaştı")).length ? "uyarı var" : "0 uyarı"],
                ["Hiç ödeme girilmemiş", d.warnings.filter((w) => w.label.startsWith("Hiç ödeme")).length ? "bankaya bak" : "—"],
              ].map(([label, value]) => (
                <li key={label} className="flex justify-between gap-3 py-1.5">
                  <span>{label}</span>
                  <span className={value === "yok" || value === "0 uyarı" || value === "—" || value === "14 gün kuralı" ? "text-muted-foreground" : "text-amber-600 dark:text-amber-400"}>{value}</span>
                </li>
              ))}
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
          {d.week.sentences.map((x) => (
            <li key={x} className={x.startsWith("Öneri:") ? "font-medium" : undefined}>
              {x}
            </li>
          ))}
        </ul>
      </section>

      {numbersOpen ? (
        <Numbers actor={actor} requestHeaders={requestHeaders} params={params} today={today} />
      ) : (
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed px-4 py-3 text-sm">
          <p className="text-muted-foreground">
            <b className="text-foreground">Rakamlar:</b> satış, brüt kâr, gider, net, bekleyen tahsilat, KDV, stok değeri, fiyatı eksik ürünler, işe göre dağılım, aylık tablo ve grafik; tarih ve TL/USD seçimiyle.
          </p>
          <Button asChild variant="outline" size="sm">
            <Link href="/finans?rakamlar=1" scroll={false}>
              <Table2 /> Aç
            </Link>
          </Button>
        </section>
      )}

      <div className="text-muted-foreground flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
        <span>Sayfalar:</span>
        {reachedFrom("/finans").map((x, i) => (
          <span key={x.href} className="flex items-center gap-2">
            {i > 0 && <span>·</span>}
            <Button asChild variant="link" size="sm" className="text-muted-foreground h-auto p-0 text-xs">
              <Link href={x.href}>{x.label}</Link>
            </Button>
          </span>
        ))}
        <span>·</span>
        <Button asChild variant="link" size="sm" className="text-muted-foreground h-auto p-0 text-xs">
          <Link href="/finans/hedefler">Hedefler</Link>
        </Button>
        <span>·</span>
        <Button asChild variant="link" size="sm" className="text-muted-foreground h-auto p-0 text-xs">
          <Link href="/finans/kdv">KDV</Link>
        </Button>
        <span className="ml-auto">Hiçbir şey sen onaylamadan gitmez. {monthName(s.month)} hedefini sen ve Adnan Bey koyarsınız; ben öneririm.</span>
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

function Figure({ label, value, note, ok }: { label: string; value: string; note: string; ok: boolean | null }) {
  return (
    <div className="bg-muted/40 rounded-lg border px-2 py-2">
      <dt className="text-muted-foreground text-[11px]">{label}</dt>
      <dd className={cn("text-lg font-semibold tabular-nums", ok === null ? "" : ok ? "text-green-600 dark:text-green-400" : "text-amber-600 dark:text-amber-400")}>{value}</dd>
      <dd className="text-muted-foreground text-[11px]">{note}</dd>
    </div>
  );
}
