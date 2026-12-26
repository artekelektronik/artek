"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { Box, ChevronDown, Plus, Search, SquareKanban } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@artek/ui/components/button";
import { Dialog, DialogContent } from "@artek/ui/components/dialog";
import { cn } from "@artek/ui/lib/utils";
import type { ActionState } from "@/lib/action-result";
import type { Board, CatalogGroup, CatalogProduct, LinkView, RowView, WorkItem, WorkKind } from "@/lib/opportunities";
import { dayText, gradeFor, markets, pageSize, signalLabel, stageLabels, stages, stockStateLabels, strongSignals, warningStockStates, type Stage } from "@/lib/opportunity-labels";
import { Detail } from "./detail";
import { AddDialog, CloseDialog, ContactDialog, ExaDialog, FindDialog, PickerDialog, ReleaseDialog, ResearchDialog, SourceDialog, StockDialog, TasksDialog, WhyDialog } from "./dialogs";
import { FamilyDrawing } from "./drawings";
import { Tag, type Tone } from "./ui";

export type Catalog = { products: CatalogProduct[]; groups: CatalogGroup[] };
export type AllWork = { items: WorkItem[]; restrictions: Board["restrictions"] };
export type Modal =
  | { kind: "picker" }
  | { kind: "tasks" }
  | { kind: "stock" }
  | { kind: "find" }
  | { kind: "why" }
  | { kind: "research" }
  | { kind: "exa" }
  | { kind: "add" }
  | { kind: "close"; row: RowView }
  | { kind: "contact"; row: RowView; mode: "record" | "plan" | "emailed" }
  | { kind: "release"; row: RowView }
  | { kind: "source"; row: RowView; link: LinkView };

// What one write needs: the row, or the Aday inside the work when the row has no record yet.
export const targetOf = (row: RowView, work: Board["work"]) =>
  row.opportunityId ? { opportunityId: row.opportunityId } : { leadId: row.leadId, work: workKey(work) };
type Market = (typeof markets)[number];
export type WorkLike = { kind: WorkKind; productId: string | null; groupKey: string | null };
export const workKey = (work: WorkLike & { market: string }) =>
  work.kind === "urun"
    ? { kind: "urun" as const, productId: work.productId!, market: work.market as Market }
    : work.kind === "grup"
      ? { kind: "grup" as const, groupKey: work.groupKey!, market: work.market as Market }
      : { kind: "ozel" as const, groupKey: work.groupKey!, market: work.market as Market };
export const workHref = (work: WorkLike & { market?: string }, extra: Record<string, string | undefined> = {}) => {
  const q = new URLSearchParams();
  q.set(work.kind, work.kind === "urun" ? work.productId! : work.groupKey!);
  if (work.market && work.market !== "Türkiye") q.set("pazar", work.market);
  for (const [k, v] of Object.entries(extra)) if (v) q.set(k, v);
  return `/musteriler/adaylar/firsatlar?${q}`;
};
export const todayIstanbul = () => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Istanbul" }).format(new Date());

export type Runner = {
  pending: boolean;
  run: (work: () => Promise<ActionState>, after?: { ok?: string; tab?: Stage; lead?: string }) => Promise<boolean>;
};

const norm = (x: string) => x.toLocaleLowerCase("tr").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i");
type View = { tab: Stage; search: string; filter: string; first: boolean; page: number; lead: string | null };

export function OpportunityBoard({
  catalog,
  board,
  problem,
  allWork,
  market,
  canEdit,
  isAdmin,
  initialFirm,
  initialTab,
}: {
  catalog: Catalog;
  board: Board | null;
  problem: string | null;
  allWork: AllWork;
  market: string;
  canEdit: boolean;
  isAdmin: boolean;
  initialFirm?: string;
  initialTab?: string;
}) {
  const router = useRouter();
  const work = board?.work ?? null;
  const key = work ? `${work.kind}:${work.kind === "urun" ? work.productId : work.groupKey}:${work.market}` : "";
  const rows = useMemo(() => board?.rows ?? [], [board]);

  // The view of each work (tab, search, filter, page, selected firm) is kept for the session, as the demo did.
  const [view, setView] = useState<View>(() => firstView(rows, initialFirm, initialTab));
  const loadedKey = useRef<string | null>(null);
  useEffect(() => {
    if (!key || loadedKey.current === key) return;
    loadedKey.current = key;
    const saved = !initialFirm && typeof sessionStorage !== "undefined" ? sessionStorage.getItem(`firsat:${key}`) : null;
    setView(saved ? { ...firstView(rows), ...(JSON.parse(saved) as Partial<View>) } : firstView(rows, initialFirm, initialTab));
  }, [key, rows, initialFirm, initialTab]);

  const [detailOpen, setDetailOpen] = useState(Boolean(initialFirm));
  const [composing, setComposing] = useState<string | null>(null); // lead whose draft is being written from Takip
  const [modal, setModal] = useState<Modal | null>(null);
  const [isPending, startTransition] = useTransition();
  const [busy, setBusy] = useState(false);

  // Every change a person makes is written through to the session, so a reload or a product switch brings it back.
  const keyRef = useRef(key);
  useEffect(() => {
    keyRef.current = key;
  }, [key]);
  const patch = useCallback(
    (p: Partial<View>) =>
      setView((v) => {
        const next = { ...v, ...p };
        if (keyRef.current) sessionStorage.setItem(`firsat:${keyRef.current}`, JSON.stringify(next));
        return next;
      }),
    [],
  );
  const run = useCallback<Runner["run"]>(
    async (fn, after) => {
      setBusy(true);
      try {
        const state = await fn();
        if (state?.error) {
          toast.error(state.error);
          return false;
        }
        if (after?.ok) toast.success(after.ok);
        setComposing(null);
        if (after?.tab || after?.lead) patch({ ...(after.tab && { tab: after.tab, search: "", filter: "", first: false }), ...(after.lead && { lead: after.lead }) });
        startTransition(() => router.refresh());
        return true;
      } finally {
        setBusy(false);
      }
    },
    [patch, router],
  );
  const runner: Runner = { pending: busy || isPending, run };

  // Filtering as the demo does it: the "İlk 10" switch, the tab, the reason filter and the search, in that order.
  const inView = (r: RowView) => !view.first || rows.filter((x) => !x.restricted).slice(0, 10).includes(r);
  const fits = (r: RowView) => inView(r) && (!view.filter || r.signal === view.filter) && norm([r.name, r.why, r.question, r.domain ?? ""].join(" ")).includes(norm(view.search.trim()));
  const counts = Object.fromEntries(stages.map((s) => [s, rows.filter((r) => fits(r) && r.stage === s).length])) as Record<Stage, number>;
  const visible = rows.filter((r) => fits(r) && r.stage === view.tab).sort((a, b) => (view.tab === "takip" ? (a.followUpOn ?? "").localeCompare(b.followUpOn ?? "") : 0));
  const totalPages = Math.max(1, Math.ceil(visible.length / pageSize));
  const selectedIndex = visible.findIndex((r) => r.leadId === view.lead);
  const page = Math.min(selectedIndex >= 0 ? Math.floor(selectedIndex / pageSize) : view.page, totalPages - 1);
  const list = visible.slice(page * pageSize, (page + 1) * pageSize);
  const selected = list.find((r) => r.leadId === view.lead) ?? list[0] ?? null;
  const signals = [...new Set(rows.map((r) => r.signal))];
  const rank = (r: RowView) => String(rows.indexOf(r) + 1).padStart(2, "0");
  const today = todayIstanbul();
  const stockNote = board?.campaign?.stockNote ?? null;
  const stockWarning = stockNote && warningStockStates.has(stockNote.state) ? stockStateLabels[stockNote.state] : null;

  const choose = (w: WorkLike, lead?: string) => {
    setModal(null);
    setDetailOpen(Boolean(lead));
    if (work && w.kind === work.kind && w.productId === work.productId && w.groupKey === work.groupKey) {
      if (lead) {
        const r = rows.find((x) => x.leadId === lead);
        patch({ lead, ...(r && { tab: r.stage, search: "", filter: "", first: false }) });
      }
      return;
    }
    router.push(workHref({ ...w, market }, { firma: lead }));
  };
  const openRow = (r: RowView) => {
    setComposing(null);
    patch({ lead: r.leadId });
    setDetailOpen(true);
  };

  const meta = work ? [work.code, work.manufacturerCode].filter(Boolean).join("  ·  ") || (work.kind === "ozel" ? "Siparişe göre sargı" : `${work.productCount} ürün`) : "";
  const stockLabel = stockNote ? stockStateLabels[stockNote.state] : "Teyit bekliyor";
  const openWork = allWork.items.length;

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-col items-start gap-x-6 gap-y-3 sm:flex-row sm:justify-between">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h1 className="text-2xl font-semibold">Ürün fırsatları</h1>
          <p className="text-muted-foreground text-sm">Önce hangi firmayla, hangi ürün için görüşelim?</p>
        </div>
        <div className="flex w-full shrink-0 gap-2 sm:w-auto sm:justify-end">
          <Button type="button" variant="outline" className="flex-1 sm:flex-none" onClick={() => setModal({ kind: "tasks" })}>
            <SquareKanban /> Tüm işler <span className="tabular-nums">{openWork}</span>
          </Button>
          <Button type="button" className="flex-1 sm:flex-none" onClick={() => setModal({ kind: work ? "find" : "picker" })}>
            <Search /> Firma bul
          </Button>
        </div>
      </header>

      {/* The banner: which product or group this work is about, and the stock note. */}
      <section className="relative flex min-h-[125px] flex-col gap-3 overflow-hidden rounded-xl bg-slate-900 p-4 text-white sm:flex-row sm:items-center sm:gap-5 sm:py-4 sm:pr-6 sm:pl-[172px] lg:pl-[238px] dark:bg-slate-800">
        <div aria-hidden className="pointer-events-none absolute top-0 right-0 grid h-[99px] w-[132px] place-items-center [mask-image:linear-gradient(270deg,#000_83%,transparent)] sm:inset-y-0 sm:right-auto sm:left-0 sm:h-auto sm:w-[168px] sm:[mask-image:linear-gradient(90deg,#000_78%,transparent)] lg:w-[225px]">
          <FamilyDrawing family={work?.family.key ?? "other"} className="w-[128px] sm:w-[163px] lg:w-[214px]" />
        </div>
        <div className="relative min-w-0 flex-1 pr-[120px] sm:pr-0">
          <span className="text-[10.5px] font-bold tracking-[1.25px] text-emerald-200/80 uppercase">{work ? (work.kind === "urun" ? work.family.title : work.kind === "grup" ? "Ürün grubu" : "Özel yapım") : "Çalışma"}</span>
          <button type="button" onClick={() => setModal({ kind: "picker" })} className="mt-1 flex max-w-full items-center gap-2 text-left hover:underline hover:underline-offset-4">
            <h2 className="truncate text-xl font-semibold tracking-tight sm:text-[23px]">{work?.name ?? "Ürün, grup veya özel yapım seç"}</h2>
            <ChevronDown className="size-4 shrink-0" />
          </button>
          <p className="mt-1 text-xs text-slate-300 sm:text-[13px]">
            {work ? `${meta}  ·  ${view.first ? "İlk 10 / " : ""}${rows.length} firma${work.sharedCode ? " · Kod ortak, ölçüyü kontrol et" : ""}` : "Başlamak için katalogdan bir ürün, bir ürün grubu ya da özel yapım (trafo, bobin) seç."}
          </p>
        </div>
        <div className="relative flex gap-2 sm:shrink-0">
          <Button type="button" variant="outline" className="flex-1 border-white/30 bg-white/5 text-white hover:bg-white/15 hover:text-white sm:flex-none" onClick={() => setModal({ kind: "picker" })}>
            <Box /> Ürün değiştir
          </Button>
          {work && work.kind === "ozel" && (
            <span className="flex items-center rounded-md border border-white/30 bg-white/5 px-3 text-sm">
              <span className="text-emerald-200/80">Üretim</span>&nbsp;Siparişe göre
            </span>
          )}
          {work && work.kind !== "ozel" && (
            <Button type="button" variant="outline" className="flex-1 border-white/30 bg-white/5 text-white hover:bg-white/15 hover:text-white sm:flex-none" onClick={() => setModal({ kind: "stock" })}>
              <span className="text-emerald-200/80">Stok</span> {stockLabel}
            </Button>
          )}
        </div>
      </section>

      {problem && <p className="text-destructive text-sm">{problem}</p>}

      {work && rows.length > 0 && (
        <>
          <div className="flex items-end justify-between gap-3 border-b">
            <nav aria-label="Fırsat durumları" className="flex min-w-0 flex-1 justify-between gap-0 sm:justify-start sm:gap-6">
              {stages.map((s) => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={view.tab === s}
                  onClick={() => {
                    setComposing(null);
                    setDetailOpen(false);
                    patch({ tab: s, search: "", filter: "", page: 0 });
                  }}
                  className={cn(
                    "text-muted-foreground relative flex min-h-11 items-center gap-1.5 pt-1 pb-3 text-xs font-medium sm:text-[13px]",
                    view.tab === s && "text-green-700 after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:bg-green-600 dark:text-green-400 dark:after:bg-green-400",
                  )}
                >
                  {stageLabels[s]}
                  <span className={cn("rounded px-1.5 py-px text-[10.5px] tabular-nums", view.tab === s ? "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-200" : "bg-muted text-muted-foreground")}>{counts[s]}</span>
                </button>
              ))}
            </nav>
            <div className="hidden shrink-0 items-center gap-1 pb-1 sm:flex">
              {rows.length > 10 && (
                <Button type="button" variant="ghost" size="sm" aria-pressed={view.first} className="text-muted-foreground" onClick={() => patch({ first: !view.first, tab: "incele", search: "", filter: "", page: 0 })}>
                  {view.first ? "Tüm firmalar" : "İlk 10 firma"}
                </Button>
              )}
              {canEdit && (
                <Button type="button" variant="ghost" size="sm" className="text-muted-foreground" onClick={() => setModal({ kind: "add" })}>
                  <Plus /> Firma ekle
                </Button>
              )}
            </div>
          </div>
          <div className="-mt-2 flex gap-1 sm:hidden">
            {rows.length > 10 && (
              <Button type="button" variant="ghost" size="sm" className="text-muted-foreground" onClick={() => patch({ first: !view.first, tab: "incele", search: "", filter: "", page: 0 })}>
                {view.first ? "Tüm firmalar" : "İlk 10 firma"}
              </Button>
            )}
            {canEdit && (
              <Button type="button" variant="ghost" size="sm" className="text-muted-foreground" onClick={() => setModal({ kind: "add" })}>
                <Plus /> Firma ekle
              </Button>
            )}
          </div>
        </>
      )}

      {board && board.references.length > 0 && <References board={board} />}

      {!work && !problem && (
        <section className="bg-card flex flex-col items-start gap-3 rounded-xl border p-6">
          <b>Ürün veya grup seçilmedi</b>
          <p className="text-muted-foreground text-sm">Önce katalogdan bir ürün ya da ürün grubu seç. Seçilen ürün için kayıtlı adaylar, önceki alıcılar ve talepler taranır; hiçbir şey yazılmaz.</p>
          <Button type="button" onClick={() => setModal({ kind: "picker" })}>
            <Box /> Ürün seç
          </Button>
        </section>
      )}

      {work && rows.length === 0 && (
        <section className="bg-card flex flex-col items-start gap-3 rounded-xl border p-6">
          <b>Bu {work.kind === "urun" ? "ürün" : work.kind === "grup" ? "grup" : "özel yapım"} için kayıtlı firma yok</b>
          <p className="text-muted-foreground text-sm">{work.name} için yeni bir araştırma hazırlayabilir veya kaynak göstererek firma ekleyebilirsin.</p>
          <div className="flex flex-wrap gap-2">
            <Button type="button" onClick={() => setModal({ kind: "research" })}>
              <Search /> Araştırma hazırla
            </Button>
            {canEdit && (
              <Button type="button" variant="outline" onClick={() => setModal({ kind: "add" })}>
                <Plus /> Firma ekle
              </Button>
            )}
          </div>
        </section>
      )}

      {work && rows.length > 0 && (
        <div className="grid items-start gap-3 min-[950px]:grid-cols-[minmax(340px,36fr)_minmax(0,64fr)] min-[950px]:gap-[18px]">
          <section className={cn("bg-card min-w-0 rounded-xl border", detailOpen && "hidden min-[950px]:block")}>
            <div className="flex gap-2 border-b p-3 sm:p-3.5">
              <label className="bg-muted text-muted-foreground flex min-h-10 min-w-0 flex-1 items-center gap-2 rounded-md px-2.5 focus-within:ring-2 focus-within:ring-green-600 sm:min-h-9">
                <Search className="size-4 shrink-0" />
                <input
                  type="search"
                  value={view.search}
                  onChange={(e) => patch({ search: e.target.value, page: 0 })}
                  placeholder="Firmalarda ara"
                  aria-label="Firmalarda ara"
                  className="text-foreground w-full min-w-0 bg-transparent py-1.5 text-base outline-none sm:text-[13px]"
                />
              </label>
              <select
                aria-label="İlgi nedeni"
                value={view.filter}
                onChange={(e) => patch({ filter: e.target.value, page: 0 })}
                className="bg-background border-input max-w-[132px] rounded-md border px-2 text-sm sm:max-w-none"
              >
                <option value="">Tüm nedenler</option>
                {signals.map((s) => (
                  <option key={s} value={s}>
                    {signalLabel(s)}
                  </option>
                ))}
              </select>
            </div>
            {list.length ? (
              <div className="divide-y">
                {list.map((r) => {
                  const current = selected?.leadId === r.leadId;
                  const { label, tone } = rowTag(r, view.tab, today);
                  return (
                    <button
                      key={r.key}
                      type="button"
                      aria-current={current}
                      onClick={() => openRow(r)}
                      className={cn("hover:bg-muted/60 flex w-full items-center gap-3 px-3.5 py-3 text-left", current && "bg-green-50 shadow-[inset_3px_0_0_0_theme(colors.green.600)] dark:bg-green-950/40")}
                    >
                      <span className="text-muted-foreground w-6 shrink-0 text-xs tabular-nums">{rank(r)}</span>
                      <span className="flex min-w-0 flex-1 flex-col">
                        <b className="truncate text-sm font-semibold">{r.name}</b>
                        <span className="text-muted-foreground truncate text-xs">{rowBlurb(r, view.tab, work.name)}</span>
                      </span>
                      <Tag tone={tone} className="whitespace-nowrap">
                        {label}
                      </Tag>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="flex flex-col items-start gap-3 p-5">
                <b className="text-sm">Bu görünümde kayıt yok.</b>
                {view.search || view.filter || view.first ? (
                  <Button type="button" variant="outline" onClick={() => patch({ search: "", filter: "", first: false, page: 0 })}>
                    Filtreleri temizle
                  </Button>
                ) : (
                  <Button type="button" variant="outline" onClick={() => patch({ tab: "incele", page: 0 })}>
                    İncelemeye dön
                  </Button>
                )}
              </div>
            )}
            {totalPages > 1 && (
              <nav aria-label="Firma sayfaları" className="flex items-center justify-between gap-2 border-t p-3 text-sm">
                <Button type="button" variant="outline" size="sm" disabled={page === 0} onClick={() => patch({ page: page - 1, lead: null })}>
                  Önceki
                </Button>
                <span className="text-muted-foreground tabular-nums">
                  {page + 1} / {totalPages}
                </span>
                <Button type="button" variant="outline" size="sm" disabled={page + 1 >= totalPages} onClick={() => patch({ page: page + 1, lead: null })}>
                  Sonraki
                </Button>
              </nav>
            )}
          </section>

          <article aria-live="polite" className={cn("bg-card min-w-0 rounded-xl border p-4 [overflow-wrap:anywhere] sm:p-5 lg:p-6", !detailOpen && "hidden min-[950px]:block")}>
            {selected ? (
              <Detail
                key={selected.key}
                row={selected}
                board={board!}
                canEdit={canEdit}
                isAdmin={isAdmin}
                composing={composing === selected.leadId}
                setComposing={(on) => setComposing(on ? selected.leadId : null)}
                runner={runner}
                stockWarning={stockWarning}
                onBack={() => setDetailOpen(false)}
                onChoose={() => setModal({ kind: "picker" })}
                onTasks={() => setModal({ kind: "tasks" })}
                open={(m) => setModal(m)}
              />
            ) : (
              <div className="text-muted-foreground text-sm">
                <b className="text-foreground block">Henüz seçim yok</b>Firma seçtiğinde gerekçeyi ve ilk soruyu burada görebilirsin.
              </div>
            )}
          </article>
        </div>
      )}

      <footer className="text-muted-foreground flex flex-wrap justify-between gap-2 text-xs">
        <small>Kaynaklar aday araştırmaları ve senin eklediğin bağlantılardır · Hiçbir ekran e-posta göndermez.</small>
        {board && <small>Son tarama: şimdi · {board.sources.map((s) => `${sourceName(s.kind)} ${s.state === "ok" ? s.count : "—"}`).join(" · ")}</small>}
      </footer>

      <Dialog open={modal !== null} onOpenChange={(open) => !open && setModal(null)}>
        <DialogContent className={cn("max-h-[92svh] overflow-y-auto [overflow-wrap:anywhere] sm:max-w-[550px]", modal?.kind === "picker" && "sm:max-w-[640px]")}>
          {modal?.kind === "picker" && <PickerDialog catalog={catalog} work={work} onChoose={choose} />}
          {modal?.kind === "tasks" && <TasksDialog allWork={allWork} onJump={(w, lead) => choose(w, lead)} />}
          {modal?.kind === "stock" && work && <StockDialog board={board!} canEdit={canEdit} runner={runner} onDone={() => setModal(null)} />}
          {modal?.kind === "find" && work && <FindDialog board={board!} canEdit={canEdit} open={setModal} />}
          {modal?.kind === "why" && work && <WhyDialog board={board!} open={setModal} />}
          {modal?.kind === "research" && work && <ResearchDialog board={board!} market={market} canEdit={canEdit} open={setModal} />}
          {modal?.kind === "exa" && work && <ExaDialog board={board!} market={market} />}
          {modal?.kind === "add" && work && <AddDialog board={board!} runner={runner} onAdded={(lead) => { setModal(null); if (lead) choose(work, lead); }} open={setModal} />}
          {modal?.kind === "close" && work && <CloseDialog row={modal.row} board={board!} isAdmin={isAdmin} runner={runner} onDone={() => setModal(null)} />}
          {modal?.kind === "contact" && work && <ContactDialog row={modal.row} board={board!} mode={modal.mode} runner={runner} onDone={() => setModal(null)} />}
          {modal?.kind === "release" && work && <ReleaseDialog row={modal.row} runner={runner} onDone={() => setModal(null)} />}
          {modal?.kind === "source" && <SourceDialog row={modal.row} link={modal.link} onDone={() => setModal(null)} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function firstView(rows: RowView[], firm?: string, tab?: string): View {
  const picked = firm ? rows.find((r) => r.leadId === firm) : undefined;
  const open = rows.find((r) => r.stage !== "kapali");
  const start: Stage = picked ? picked.stage : stages.includes(tab as Stage) ? (tab as Stage) : rows.some((r) => r.stage === "incele") || !rows.length ? "incele" : open ? open.stage : "kapali";
  return { tab: start, search: "", filter: "", first: false, page: 0, lead: picked?.leadId ?? null };
}

export function displayClosed(r: RowView, workName: string) {
  if (r.restricted) return "Rakip · Tüm ürünler";
  if (r.closedByRestriction) return "Engel kaldırıldı · Kapalı";
  if (r.lockedReason) return r.lockedReason;
  return `${r.closeReason ?? "Kapalı"} · Yalnızca ${workName}`;
}

function rowBlurb(r: RowView, tab: Stage, workName: string) {
  if (tab === "kapali") return displayClosed(r, workName);
  if (tab === "takip") return `${signalLabel(r.signal)} · ${dayText(r.followUpOn) || "Tarih yok"}`;
  return `${signalLabel(r.signal)} · ${r.links.length} kaynak`;
}

function rowTag(r: RowView, tab: Stage, today: string): { label: string; tone: Tone } {
  if (r.restricted) return { label: "Rakip", tone: "amber" };
  if (tab === "taslak") return { label: r.approved ? "Onaylı" : "Taslak", tone: r.approved ? "green" : "" };
  if (tab === "takip") return { label: !r.followUpOn ? "Planlı" : r.followUpOn < today ? "Gecikti" : r.followUpOn === today ? "Bugün" : "Planlı", tone: "amber" };
  if (tab === "kapali") return { label: "Kapalı", tone: "" };
  return { label: gradeFor(r.signal), tone: r.signal === "uyusmazlik" ? "amber" : strongSignals.has(r.signal) ? "green" : "" };
}

const sourceName = (kind: string) => ({ aday: "Aday", alim: "Alıcı", talep: "Talep", teklif: "Teklif" })[kind] ?? kind;

// Records that already exist elsewhere for this work: they open their own screens and are never made Adaylar again.
function References({ board }: { board: Board }) {
  const kinds = { alim: "Önceki alıcı", talep: "Açık talep", teklif: "Fiyat çalışması" } as const;
  return (
    <details className="bg-card rounded-xl border px-4 py-3 text-sm">
      <summary className="cursor-pointer font-medium">
        Kayıtlı müşteri, talep ve teklif eşleşmeleri <span className="text-muted-foreground tabular-nums">({board.references.length})</span>
      </summary>
      <ul className="mt-3 flex flex-col gap-2">
        {board.references.map((x) => (
          <li key={`${x.kind}:${x.id}`} className="flex flex-wrap items-start gap-x-3 gap-y-1">
            <Tag tone={x.kind === "alim" ? "green" : x.kind === "talep" && x.open ? "amber" : ""}>{kinds[x.kind]}</Tag>
            <span className="min-w-0 flex-1">
              <a href={x.href} className="font-medium underline-offset-4 hover:underline">
                {x.name}
              </a>
              <span className="text-muted-foreground block text-xs">{x.why}</span>
            </span>
          </li>
        ))}
      </ul>
    </details>
  );
}
