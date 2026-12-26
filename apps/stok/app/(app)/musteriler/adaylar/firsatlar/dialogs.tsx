"use client";

import { useEffect, useState } from "react";
import { Box, Check, Copy, ExternalLink, Plus, Scale, Search } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@artek/ui/components/button";
import { DialogDescription, DialogHeader, DialogTitle } from "@artek/ui/components/dialog";
import { Input } from "@artek/ui/components/input";
import { Textarea } from "@artek/ui/components/textarea";
import { cn } from "@artek/ui/lib/utils";
import type { Board, LinkView, RowView } from "@/lib/opportunities";
import { blockReason, channelLabels, channels, closeReasons, customWorks, dayText, markets, outcomes, researchKinds, stockStateLabels, type ResearchKind } from "@/lib/opportunity-labels";
import { researchBrief, shareableProduct, webQuery } from "@/lib/opportunity-text";
import { blockFirmAction, closeOpportunityAction, commitRowsAction, liftRestrictionAction, openWorkOfFirmAction, planFollowUpAction, previewIntakeAction, recordContactAction, saveStockNoteAction, type PreviewResult } from "./actions";
import { targetOf, todayIstanbul, workKey, type AllWork, type Catalog, type Modal, type Runner, type WorkLike } from "./board";
import { Cap, Field, Hint, Pick, Tag, Well, nativeInput } from "./ui";

const needle = (s: string) => s.toLocaleLowerCase("tr").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i").replace(/[^a-z0-9]/g, "");
const useRequestId = () => useState(() => crypto.randomUUID())[0];
const shareable = (b: Board) =>
  shareableProduct(b.work.kind === "urun" ? { name: b.work.name, category: b.work.category, manufacturerCode: b.work.manufacturerCode } : null, { title: b.work.name, sub: b.work.kind === "ozel" ? "siparişe göre sargı" : `${b.work.productCount} ürün` });

function Head({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <DialogHeader>
      <DialogTitle>{title}</DialogTitle>
      {children ? <DialogDescription>{children}</DialogDescription> : <DialogDescription className="sr-only">{title}</DialogDescription>}
    </DialogHeader>
  );
}
function Actions({ children }: { children: React.ReactNode }) {
  return <div className="mt-2 flex flex-col-reverse gap-2 border-t pt-4 sm:flex-row sm:justify-end">{children}</div>;
}

// Ürün veya grup seç: the active catalogue, grouped by category, searched by name or code.
export function PickerDialog({ catalog, work, onChoose }: { catalog: Catalog; work: Board["work"] | null; onChoose: (w: WorkLike) => void }) {
  const [q, setQ] = useState("");
  const n = needle(q);
  const chips = [...catalog.groups].sort((a, b) => b.count - a.count).slice(0, 5);
  const current = (w: WorkLike) => Boolean(work && work.kind === w.kind && work.productId === w.productId && work.groupKey === w.groupKey);
  return (
    <>
      <Head title="Ürün, grup veya özel yapım seç">
        {catalog.products.length} ürün · {catalog.groups.length} grup · 2 özel yapım · Aktif katalog.
      </Head>
      <label className="bg-muted text-muted-foreground flex min-h-10 items-center gap-2 rounded-md px-2.5 focus-within:ring-2 focus-within:ring-green-600">
        <Search className="size-4 shrink-0" />
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Katalogda ara" placeholder="ETD49, 6ET1, ART-0023…" className="text-foreground w-full bg-transparent py-1.5 text-base outline-none sm:text-sm" autoFocus />
      </label>
      <div className="flex flex-wrap gap-2">
        {chips.map((g) => (
          <Button key={g.key} type="button" variant="outline" size="sm" onClick={() => onChoose({ kind: "grup", productId: null, groupKey: g.key })}>
            {g.title}
          </Button>
        ))}
      </div>
      <div className="flex max-h-[55svh] flex-col gap-2 overflow-y-auto pr-1">
        {/* Özel yapım: trafo and bobin wound to order; not stock products, so they sit before the catalogue. */}
        {customWorks.some((w) => !n || needle(`${w.title} ${w.sub} özel yapım`).includes(n)) && (
          <div className="rounded-lg border">
            <div className="px-3.5 py-2.5 text-sm font-medium">
              Özel yapım <small className="text-muted-foreground">(siparişe göre sargı)</small>
            </div>
            <div className="flex flex-col gap-1.5 px-2 pb-2">
              {customWorks
                .filter((w) => !n || needle(`${w.title} ${w.sub} özel yapım`).includes(n))
                .map((w) => {
                  const like = { kind: "ozel" as const, productId: null, groupKey: w.key };
                  return <Pick key={w.key} title={w.title} small={w.sub} pressed={current(like)} onClick={() => onChoose(like)} right={current(like) ? <Check className="size-4 text-green-700 dark:text-green-400" /> : <Scale className="text-muted-foreground size-4" />} />;
                })}
            </div>
          </div>
        )}
        {catalog.groups.map((g) => {
          const all = catalog.products.filter((p) => p.category === g.key);
          const subset = n ? all.filter((p) => [p.name, p.code, p.manufacturerCode ?? "", p.manufacturer ?? "", g.title].some((v) => needle(v).includes(n))) : all;
          if (!subset.length) return null;
          const open = Boolean(n) || work?.category === g.key;
          return (
            <details key={g.key} open={open} className="rounded-lg border">
              <summary className="cursor-pointer px-3.5 py-2.5 text-sm font-medium">
                {g.title} <small className="text-muted-foreground">({subset.length})</small>
              </summary>
              <div className="flex flex-col gap-1.5 px-2 pb-2">
                <Pick title="Grubun tamamı" small={`${all.length} ürün`} pressed={current({ kind: "grup", productId: null, groupKey: g.key })} onClick={() => onChoose({ kind: "grup", productId: null, groupKey: g.key })} right={<Box className="text-muted-foreground size-4" />} />
                {subset.map((p) => {
                  const w = { kind: "urun" as const, productId: p.id, groupKey: null };
                  return (
                    <Pick
                      key={p.id}
                      title={p.name}
                      small={`${p.code}${p.manufacturerCode ? ` · ${p.manufacturerCode}` : ""}${p.sharedCode ? " · Kod ortak, ölçüyü kontrol et" : ""}`}
                      pressed={current(w)}
                      onClick={() => onChoose(w)}
                      right={current(w) ? <Check className="size-4 text-green-700 dark:text-green-400" /> : <Box className="text-muted-foreground size-4" />}
                    />
                  );
                })}
              </div>
            </details>
          );
        })}
        {n && !catalog.products.some((p) => [p.name, p.code, p.manufacturerCode ?? "", p.manufacturer ?? "", p.category].some((v) => needle(v).includes(n))) && (
          <div className="text-muted-foreground p-4 text-sm">
            <b className="text-foreground block">Katalogda bulunamadı</b>Adı veya kodu kısaltarak ara.
          </div>
        )}
      </div>
    </>
  );
}

// Tüm ürünlerdeki işler: every open draft and follow-up, nearest first, and the firms we don't share with.
export function TasksDialog({ allWork, onJump }: { allWork: AllWork; onJump: (w: WorkLike, lead: string) => void }) {
  const today = todayIstanbul();
  return (
    <>
      <Head title="Tüm ürünlerdeki işler">Tüm ürün ve gruplardaki takipler ve taslaklar. Tarihi en yakın olan üstte görünür.</Head>
      {!allWork.items.length ? (
        <Well>Henüz açık iş yok. Bir firma seçip “Taslak hazırla” veya “Takip planla” ile başla.</Well>
      ) : (
        <div className="flex max-h-[50svh] flex-col gap-1.5 overflow-y-auto pr-1">
          {allWork.items.map((x) => (
            <Pick
              key={x.opportunityId}
              title={x.name}
              small={x.work.name}
              onClick={() => onJump(x.work, x.leadId)}
              right={<Tag tone={x.followUpOn && x.followUpOn <= today ? "amber" : "green"}>{x.stage === "takip" ? dayText(x.followUpOn) || "Tarih yok" : x.approved ? "Onaylı" : "Taslak"}</Tag>}
            />
          ))}
        </div>
      )}
      {allWork.restrictions.length > 0 && (
        <div className="flex flex-col gap-1.5">
          <Cap>Bilgi paylaşılmayan firmalar · {allWork.restrictions.length}</Cap>
          {allWork.restrictions.map((r) => (
            <div key={r.id} className="flex items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-sm">
              <span className="min-w-0">
                <span className="block font-medium">{r.name}</span>
                {r.domain && <span className="text-muted-foreground text-xs">{r.domain}</span>}
              </span>
              <Tag tone="amber">Rakip</Tag>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

// Stok kontrolü: the ledger's figure for the Lokasyon the person may see, and the team's own check note.
export function StockDialog({ board, canEdit, runner, onDone }: { board: Board; canEdit: boolean; runner: Runner; onDone: () => void }) {
  const saved = board.campaign?.stockNote ?? null;
  const [state, setState] = useState<keyof typeof stockStateLabels>(saved?.state ?? "teyit_bekliyor");
  const [note, setNote] = useState(saved?.note ?? "");
  const tips: Record<string, string> = {
    emi: "Aynı gövdede farklı sürümler olabilir; üretici kodunun son ekini kontrol et.",
    etd: "Ölçü, malzeme, hava aralığı, yarım nüve veya takım ve karkas uyumunu teyit et.",
    ee: "Geometri, malzeme, karkas, hava aralığı ve takım bilgisini kontrol et.",
    cable: "İç çap, kablo çapı, gövde boyu ve frekansa göre empedansı karşılaştır.",
    iron: "Malzeme soneki ile gövde ölçüsünü ayrı kontrol et. Aynı gövdede farklı malzemeler var.",
  };
  const w = board.work;
  return (
    <>
      <Head title="Stok kontrolü" />
      <Well>
        <b>{w.name}</b>
        <p className="text-muted-foreground mt-1 text-xs">{w.kind === "urun" ? `${w.code} · ${w.manufacturerCode ?? "Üretici kodu eksik"}` : `${w.productCount} ürün`}</p>
        <div className="mt-2 text-sm">
          {board.stock.state === "ok" ? (
            <>
              <b className="tabular-nums">
                {board.stock.total} {board.stock.unit}
              </b>{" "}
              kullanılabilir · {board.stock.companyTotal ? "şirket toplamı" : "lokasyonlarının toplamı"}
              <ul className="text-muted-foreground mt-1 text-xs">
                {board.stock.lines.map((l) => (
                  <li key={l.name} className="tabular-nums">
                    {l.name}: {l.available}
                  </li>
                ))}
              </ul>
            </>
          ) : board.stock.state === "grup" ? (
            <span className="text-muted-foreground">Grup için toplam gösterilmez; her ürünün stoğu kendi kartında.</span>
          ) : board.stock.state === "ozel" ? (
            <span className="text-muted-foreground">Özel yapım siparişe göre üretilir; stok tutulmaz.</span>
          ) : (
            <span className="text-muted-foreground">Stok görme yetkin yok; sayı gösterilmiyor.</span>
          )}
        </div>
      </Well>
      <p className="text-muted-foreground text-sm">{tips[w.family.key] ?? "Tam kodu, ölçüleri, malzemeyi ve stok birimini teyit et."}</p>
      <Field label="Kontrol durumu">
        <select value={state} onChange={(e) => setState(e.target.value as keyof typeof stockStateLabels)} disabled={!canEdit} className={nativeInput}>
          {Object.entries(stockStateLabels).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Bu seçime özel not">
        <Textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={450} rows={3} readOnly={!canEdit} placeholder="Örneğin kutu etiketi kontrol edilecek." />
      </Field>
      <Hint>Not ekip içindir; stok hareketi yapmaz. Ürün ve grup kontrolleri ayrıdır.{saved && ` Son güncelleme ${new Date(saved.at).toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" })}.`}</Hint>
      <Actions>
        <Button type="button" variant="outline" onClick={onDone}>
          Vazgeç
        </Button>
        {canEdit && (
          <Button type="button" disabled={runner.pending} onClick={() => runner.run(() => saveStockNoteAction({ work: workKey(w), state, note }), { ok: "Stok notu kaydedildi." }).then((ok) => ok && onDone())}>
            Notu kaydet
          </Button>
        )}
      </Actions>
    </>
  );
}

// Firma bul: what the scan found in our own records, and the ways to add more firms.
export function FindDialog({ board, canEdit, open }: { board: Board; canEdit: boolean; open: (m: Modal) => void }) {
  const matched = board.rows.filter((r) => !r.restricted && r.signal !== "elle").length;
  const manual = board.rows.filter((r) => !r.restricted && r.signal === "elle").length;
  const names = { aday: "Aday araştırması", alim: "Önceki alıcı", talep: "Açık talep", teklif: "Fiyat çalışması" } as const;
  return (
    <>
      <Head title="Firma bul" />
      <Well>
        <b>{board.work.name}</b>
        <p className="text-muted-foreground mt-1 text-xs">
          {matched} kayıtlı firma eşleşmesi · {manual} elle eklenen firma
        </p>
        <ul className="text-muted-foreground mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
          {board.sources.map((s) => (
            <li key={s.kind} className="tabular-nums">
              {names[s.kind]}: {s.state === "ok" ? s.count : "erişim yok"}
            </li>
          ))}
        </ul>
      </Well>
      <p className="text-muted-foreground text-sm">Ürün seçildiğinde aday araştırmaları, onaylı faturalar, talepler ve fiyat çalışmaları taranır. İnternet araması yapılmaz; hiçbir şey yazılmaz.</p>
      <div className="flex flex-col gap-1.5">
        <Pick title="Eşleşme nasıl çalışıyor?" small="Fatura, talep ve aday kaydı örneğini gör" onClick={() => open({ kind: "why" })} right={<Box className="text-muted-foreground size-4" />} />
        <Pick title="Yeni firma araştır" small="Ürüne göre arama metni hazırla ve web’de ara" onClick={() => open({ kind: "research" })} right={<Search className="text-muted-foreground size-4" />} />
        {canEdit && <Pick title="Sonuçları ekle" small="Kaynaklı firma satırları veya artek.firsat/1 rapor dosyası" onClick={() => open({ kind: "add" })} right={<Plus className="text-muted-foreground size-4" />} />}
        <Pick title="Exa araştırması" small="İkinci aşama · Bağlantı kapalı" onClick={() => open({ kind: "exa" })} right={<Scale className="text-muted-foreground size-4" />} />
      </div>
    </>
  );
}

export function WhyDialog({ board, open }: { board: Board; open: (m: Modal) => void }) {
  const count = (kind: string) => board.sources.find((s) => s.kind === kind);
  const w = board.work;
  return (
    <>
      <Head title="Eşleşme nasıl çalışıyor?">
        <b>{w.name}</b> · Bu ekran kayıtlı araştırmalar ve senin eklediğin kaynaklarla çalışır. Üç tür eşleşme vardır.
      </Head>
      <Well>
        <Tag tone="green">Önceki alıcı · {count("alim")?.count ?? 0}</Tag>
        <p className="mt-2 text-sm">
          <b>A</b> · Onaylanmış, iade olmayan faturada {w.kind === "urun" ? "aynı ürün" : "gruptan bir ürün"} bulunursa müşteriye dönüş önerilir. Tekrar aday yapılmaz; müşteri kartı açılır.
        </p>
      </Well>
      <Well>
        <Tag tone="amber">Açık talep · {count("talep")?.count ?? 0}</Tag>
        <p className="mt-2 text-sm">
          <b>B</b> · Talepte {w.manufacturerCode ?? w.code ?? w.name} geçiyorsa tam kod ve firma bilgisi doğrulanır, önce bu talebe yanıt verilir.
        </p>
      </Well>
      <Well>
        <Tag>Aday araştırması · {count("aday")?.count ?? 0}</Tag>
        <p className="mt-2 text-sm">
          <b>C</b> · Adayın sayfasında {w.family.title.toLocaleLowerCase("tr")} ile ilgili bir ürün varsa bu bir satış ipucudur. Güncel alım ihtiyacını sormak gerekir.
        </p>
      </Well>
      <p className="text-muted-foreground text-sm">Yalnızca sektör benzerliği, aynı ölçü veya benzer kod alım kanıtı sayılmaz. {count("teklif")?.state === "erisim_yok" && "Fiyat çalışmaları Finans yetkisiyle görünür."} Hiç sonuç çıkmazsa araştırmayı genişletebilirsin.</p>
      <Actions>
        <Button type="button" variant="outline" onClick={() => open({ kind: "find" })}>
          Geri
        </Button>
        <Button type="button" onClick={() => open({ kind: "research" })}>
          Araştırma hazırla
        </Button>
      </Actions>
    </>
  );
}

// Yeni firma araştır: a brief to paste into an assistant, and a web search. Stock, price and internal notes never go in it.
export function ResearchDialog({ board, market: initialMarket, canEdit, open }: { board: Board; market: string; canEdit: boolean; open: (m: Modal) => void }) {
  const key = `firsat:arastirma:${board.work.kind}:${board.work.productId ?? board.work.groupKey}`;
  const saved = typeof sessionStorage !== "undefined" ? (JSON.parse(sessionStorage.getItem(key) ?? "null") as { market: string; kind: ResearchKind } | null) : null;
  const [market, setMarket] = useState(saved?.market ?? initialMarket);
  const [kind, setKind] = useState<ResearchKind>(saved?.kind ?? "Üreticiler");
  const [copied, setCopied] = useState("");
  useEffect(() => sessionStorage.setItem(key, JSON.stringify({ market, kind })), [key, market, kind]);
  const text = shareable(board);
  const brief = researchBrief(text, board.work.family, market, kind);
  const copy = () => {
    if (!navigator.clipboard) return setCopied("Metni seçip cihazının kopyala komutunu kullanabilirsin.");
    navigator.clipboard.writeText(brief).then(() => setCopied("Metin kopyalandı."), () => setCopied("Metni seçip cihazının kopyala komutunu kullanabilirsin."));
  };
  const search = () => window.open(`https://www.google.com/search?q=${encodeURIComponent(webQuery(board.work.name, board.work.family, market, kind))}`, "_blank", "noopener");
  return (
    <>
      <Head title="Yeni firma araştır">
        <b>{text}</b>
      </Head>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Pazar">
          <select value={market} onChange={(e) => setMarket(e.target.value)} className={nativeInput}>
            {markets.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </Field>
        <Field label="Hedef">
          <select value={kind} onChange={(e) => setKind(e.target.value as ResearchKind)} className={nativeInput}>
            {researchKinds.map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        </Field>
      </div>
      <Field label="Araştırma metni">
        <Textarea value={brief} readOnly rows={7} onFocus={(e) => e.currentTarget.select()} />
      </Field>
      <p className="text-muted-foreground text-sm">ChatGPT veya Claude’a yapıştır. Sorguda stok miktarı, fiyat ve iç not bulunmaz; sonuçları “Sonuçları ekle” ile kontrol ederek kaydedersin.</p>
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" onClick={copy}>
          <Copy /> Metni kopyala
        </Button>
        <Button type="button" variant="outline" onClick={search}>
          <ExternalLink /> Web’de ara
        </Button>
      </div>
      {copied && (
        <Hint aria-live="polite">{copied}</Hint>
      )}
      <Actions>
        <Button type="button" variant="outline" onClick={() => open({ kind: "find" })}>
          Geri
        </Button>
        {canEdit && (
          <Button type="button" onClick={() => open({ kind: "add" })}>
            Sonuçları ekle
          </Button>
        )}
      </Actions>
    </>
  );
}

export function ExaDialog({ board, market }: { board: Board; market: string }) {
  const brief = researchBrief(shareable(board), board.work.family, market, "Üreticiler");
  return (
    <>
      <Head title="Exa araştırması">İkinci aşama · Exa bağlantısı bu sürümde kapalı. Bu ekran arama başlatmaz ve ücret oluşturmaz.</Head>
      <Field label="Websets’te elle denemek için araştırma metni">
        <Textarea value={brief} readOnly rows={6} onFocus={(e) => e.currentTarget.select()} />
      </Field>
      <p className="text-muted-foreground text-sm">Exa açıldığında sonuçlar aynı önizleme kapısından geçer: mevcut müşteriler, adaylar ve engelli firmalar ayıklanır, kalanlar kaynaklarıyla “Sonuçları ekle” listesine düşer.</p>
    </>
  );
}

// Kaynaklı firma ekle: pasted lines or a report file, checked against the records before anything is saved.
export function AddDialog({ board, runner, onAdded, open }: { board: Board; runner: Runner; onAdded: (lead?: string) => void; open: (m: Modal) => void }) {
  const requestId = useRequestId();
  const [mode, setMode] = useState<"satirlar" | "rapor">("satirlar");
  const [text, setText] = useState("");
  const [fileName, setFileName] = useState("");
  const [preview, setPreview] = useState<PreviewResult | null>(null);
  const [chosen, setChosen] = useState<Set<number>>(new Set());
  const [checking, setChecking] = useState(false);
  const work = workKey(board.work);
  const rows = preview?.rows ?? [];
  const selectable = rows.filter((r) => r.selectable);

  const inspect = async () => {
    setChecking(true);
    const r = await previewIntakeAction({ work, kind: mode, text });
    setChecking(false);
    if (r.error) toast.error(r.error);
    setPreview(r);
    setChosen(new Set());
  };
  const readFile = (file: File | undefined) => {
    if (!file) return;
    if (file.size > 512 * 1024) return toast.error("Dosya 512 KiB sınırını aşıyor.");
    file.text().then((t) => {
      setText(t);
      setFileName(file.name);
      setPreview(null);
    });
  };
  const commit = () =>
    runner
      .run(
        async () => {
          const r = await commitRowsAction({ work, requestId, report: preview!.report!, reportDate: preview!.reportDate ?? null, rows: rows.filter((p) => chosen.has(p.line) && p.row).map((p) => p.row!) });
          if (r.result && !r.error) {
            const { leadsAdded, linked, opportunities, skipped } = r.result;
            return { ...r, saved: true, message: `${opportunities} firma eklendi · ${leadsAdded} yeni aday, ${linked} mevcut aday${skipped.length ? `, ${skipped.length} atlandı` : ""}.` };
          }
          return r;
        },
        { tab: "incele" },
      )
      .then((ok) => ok && onAdded());

  return (
    <>
      <Head title="Kaynaklı firma ekle">
        Seçili çalışma · <b>{board.work.name}</b>
      </Head>
      <div className="flex gap-1 rounded-lg border p-1 text-sm">
        {(["satirlar", "rapor"] as const).map((m) => (
          <button key={m} type="button" onClick={() => { setMode(m); setText(""); setFileName(""); setPreview(null); }} className={cn("flex-1 rounded-md px-3 py-1.5", mode === m ? "bg-muted font-medium" : "text-muted-foreground")}>
            {m === "satirlar" ? "Satır yapıştır" : "Rapor dosyası"}
          </button>
        ))}
      </div>
      {mode === "satirlar" ? (
        <Field label="Her satıra bir firma, en fazla 100 satır">
          <Textarea value={text} onChange={(e) => { setText(e.target.value); setPreview(null); }} maxLength={100000} rows={5} placeholder="Firma | https://firma.example/urun | Ürüne dair somut bulgu" />
        </Field>
      ) : (
        <Field label="artek.firsat/1 biçiminde JSON dosyası, en fazla 512 KiB">
          <input type="file" accept="application/json,.json" onChange={(e) => readFile(e.target.files?.[0])} className="text-sm" />
          {fileName && <Hint>{fileName} okundu. Önizle ile kontrol et.</Hint>}
        </Field>
      )}
      <p className="text-muted-foreground text-sm">Yalnızca herkese açık kurumsal kaynaklar kullan. Adresler ziyaret edilmez. Kontrol sonrası seçtiklerin bu çalışmaya eklenir; aynı dosya ikinci kez bir şey eklemez.</p>
      {preview && rows.length > 0 && (
        <div className="flex flex-col gap-2 rounded-lg border p-3">
          <b className="text-sm">
            {selectable.length} seçilebilir · {rows.length - selectable.length} atlandı
            {preview.report && preview.report !== "Elle eklendi" && <span className="text-muted-foreground font-normal"> · {preview.report}</span>}
          </b>
          <div className="flex max-h-[40svh] flex-col gap-1 overflow-y-auto">
            {rows.map((p) => (
              <label key={p.line} className={cn("flex min-h-10 items-start gap-2.5 rounded-md px-1 py-1.5 text-sm", !p.selectable && "opacity-60")}>
                <input type="checkbox" disabled={!p.selectable} checked={chosen.has(p.line)} onChange={(e) => setChosen((s) => { const n = new Set(s); if (e.target.checked) n.add(p.line); else n.delete(p.line); return n; })} className="mt-0.5 size-4 accent-green-700" />
                <span className="min-w-0">
                  <b className="block">{p.name.slice(0, 120) || `${p.line}. satır`}</b>
                  <small className="text-muted-foreground block">{p.reason}</small>
                  {p.selectable && (
                    <>
                      <span className="block text-xs">{p.why}</span>
                      {p.url && <small className="text-muted-foreground block">{p.url}</small>}
                    </>
                  )}
                </span>
              </label>
            ))}
          </div>
          {selectable.length > 0 && (
            <div className="flex justify-between gap-2">
              <Button type="button" variant="ghost" size="sm" onClick={() => setChosen(new Set(chosen.size === selectable.length ? [] : selectable.map((p) => p.line)))}>
                {chosen.size === selectable.length ? "Seçimi kaldır" : "Tümünü seç"}
              </Button>
              <Button type="button" disabled={!chosen.size || runner.pending} onClick={commit}>
                Seçilenleri ekle
              </Button>
            </div>
          )}
        </div>
      )}
      <Actions>
        <Button type="button" variant="outline" onClick={() => open({ kind: "find" })}>
          Geri
        </Button>
        <Button type="button" disabled={!text.trim() || checking} onClick={inspect}>
          {checking ? "Kontrol ediliyor…" : "Önizle"}
        </Button>
      </Actions>
    </>
  );
}

// Neden uygun değil?: a product-level reason closes this work only; the competitor reason blocks the firm everywhere.
export function CloseDialog({ row, board, isAdmin, runner, onDone }: { row: RowView; board: Board; isAdmin: boolean; runner: Runner; onDone: () => void }) {
  const requestId = useRequestId();
  const [reason, setReason] = useState<string>("");
  const [custom, setCustom] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [openWork, setOpenWork] = useState<number | null>(null);
  useEffect(() => {
    openWorkOfFirmAction(row.leadId).then(setOpenWork);
  }, [row.leadId]);
  const competitor = reason === "competitor";
  const ready = reason && (!competitor || confirmed) && (reason !== "Diğer" || custom.trim());
  const save = () => {
    if (competitor)
      return runner.run(() => blockFirmAction({ leadId: row.leadId, requestId, confirmed }), { ok: "Tüm ürünlerde bilgi paylaşımı engellendi.", tab: "kapali", lead: row.leadId }).then((ok) => ok && onDone());
    const text = reason === "Diğer" ? custom.trim() : reason;
    return runner.run(() => closeOpportunityAction({ target: targetOf(row, board.work), requestId, expectedVersion: row.opportunityId ? row.version : undefined, reason: text }), { ok: `${text} · Yalnızca bu çalışma kapatıldı.`, tab: "kapali", lead: row.leadId }).then((ok) => ok && onDone());
  };
  const radio = (value: string, label: React.ReactNode, disabled = false) => (
    <label key={value} className={cn("flex min-h-10 items-start gap-2.5 rounded-md px-1 py-1.5 text-sm", disabled && "opacity-60")}>
      <input type="radio" name="reason" value={value} disabled={disabled} checked={reason === value} onChange={() => { setReason(value); setConfirmed(false); }} className="mt-1 size-4 accent-green-700" />
      <span>{label}</span>
    </label>
  );
  return (
    <>
      <Head title="Neden uygun değil?">
        <b>{row.name}</b> · {row.domain ?? "Site yok"}
      </Head>
      <fieldset className="rounded-lg border px-3 py-2">
        <legend className="text-muted-foreground px-1 text-xs font-medium">Tüm ürünler ve gruplar</legend>
        {radio(
          "competitor",
          <>
            <strong>{blockReason}</strong>
            <small className="text-muted-foreground block">Hiçbir ürün için taslak hazırlama veya takip başlatma. Mevcut işleri kapat.{!isAdmin && " Bu karar yönetici yetkisi ister."}</small>
          </>,
          !isAdmin,
        )}
      </fieldset>
      <fieldset className="rounded-lg border px-3 py-2">
        <legend className="text-muted-foreground px-1 text-xs font-medium">Yalnızca {board.work.name}</legend>
        {closeReasons.map((r) => radio(r, r))}
      </fieldset>
      {reason === "Diğer" && (
        <Field label="Kısa gerekçe">
          <Input value={custom} onChange={(e) => setCustom(e.target.value)} maxLength={150} required autoFocus />
        </Field>
      )}
      {competitor && (
        <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100">
          <b>{row.name}</b> için {openWork ?? "…"} açık iş var. Varsa onaylar ve taslaklar kaldırılır. Geçmiş notlar korunur.
          <label className="mt-2 flex min-h-10 items-start gap-2.5">
            <input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} className="mt-0.5 size-4 accent-amber-700" />
            Bu firmayla hiçbir ürün için bilgi paylaşılmayacağını onaylıyorum.
          </label>
        </div>
      )}
      <Actions>
        <Button type="button" variant="outline" onClick={onDone}>
          Vazgeç
        </Button>
        <Button type="button" variant={competitor ? "destructive" : "default"} disabled={!ready || runner.pending} onClick={save}>
          {competitor ? "Tüm ürünlerde engelle" : "Fırsatı kapat"}
        </Button>
      </Actions>
    </>
  );
}

const nowLocal = () => `${todayIstanbul()}T${new Intl.DateTimeFormat("tr-TR", { timeZone: "Europe/Istanbul", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date())}`;

// Görüşme sonucu / Takip planla / Gmail gönderimini kaydet: what happened, or when to look again.
export function ContactDialog({ row, board, mode, runner, onDone }: { row: RowView; board: Board; mode: "record" | "plan" | "emailed"; runner: Runner; onDone: () => void }) {
  const requestId = useRequestId();
  const today = todayIstanbul();
  const planning = mode === "plan";
  const emailed = mode === "emailed";
  const prev = row.followUpOn && row.followUpOn >= today ? row.followUpOn : "";
  const [channel, setChannel] = useState<(typeof channels)[number]>(emailed || row.approved ? "eposta" : "telefon");
  const [at, setAt] = useState(nowLocal());
  const [outcome, setOutcome] = useState<string>(emailed ? outcomes[0] : "");
  const [due, setDue] = useState(prev);
  const [note, setNote] = useState(planning ? (row.planNote ?? "") : "");
  const closes = !planning && outcomes.indexOf(outcome as (typeof outcomes)[number]) >= 3;
  const title = emailed ? "Gmail gönderimini kaydet" : planning ? (prev ? "Takibi düzenle" : "Takip planla") : "Görüşme sonucu";
  const intro = emailed ? "Yalnızca Gmail’den gerçekten gönderdiysen kaydet. Bu işlem tekrar e-posta göndermez." : planning ? "Ne zaman tekrar bakmak istiyorsun? Bu işlem yalnızca Takip listene bir iş ekler." : "Yaptığın görüşmeyi veya gönderdiğin mesajı buraya not et. Ses kaydı alınmaz, mesaj gönderilmez.";
  const target = targetOf(row, board.work);
  const expectedVersion = row.opportunityId ? row.version : undefined;
  const save = () => {
    if (planning) {
      if (!due) return toast.error("Takip tarihi seçin.");
      return runner.run(() => planFollowUpAction({ target, requestId, expectedVersion, on: due, note }), { ok: "Takip listesi güncellendi.", tab: "takip", lead: row.leadId }).then((ok) => ok && onDone());
    }
    if (!outcome) return toast.error("Sonuç seçin.");
    if (!closes && !due) return toast.error("Bu sonuç için takip tarihi gerekli.");
    return runner
      .run(() => recordContactAction({ target, requestId, expectedVersion, channel, at, outcome: outcome as (typeof outcomes)[number], followUpOn: closes ? "" : due, note, declared: emailed }), { ok: emailed ? "Gönderim beyanı kaydedildi." : "Görüşme sonucu kaydedildi.", tab: closes ? "kapali" : "takip", lead: row.leadId })
      .then((ok) => ok && onDone());
  };
  return (
    <>
      <Head title={title}>
        <b>{row.name}</b> · {board.work.name}
      </Head>
      <p className="text-muted-foreground text-sm">{intro}</p>
      {!planning && (
        <>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Kanal">
              <select value={channel} disabled={emailed} onChange={(e) => setChannel(e.target.value as (typeof channels)[number])} className={nativeInput}>
                {channels.map((c) => (
                  <option key={c} value={c}>
                    {channelLabels[c]}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Ne zaman? · İstanbul">
              <input type="datetime-local" value={at} max={nowLocal()} required onChange={(e) => setAt(e.target.value)} className={nativeInput} />
            </Field>
          </div>
          <Field label="Sonuç">
            <select value={outcome} required onChange={(e) => setOutcome(e.target.value)} className={nativeInput}>
              <option value="">Sonuç seç</option>
              {outcomes.map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </Field>
        </>
      )}
      {!closes && (
        <Field label={planning ? "Takip tarihi" : "Tekrar ne zaman takip edeceksin?"}>
          <input type="date" value={due} min={today} required onChange={(e) => setDue(e.target.value)} className={nativeInput} />
        </Field>
      )}
      {closes && <Hint>Yalnızca bu fırsat kapanır. Diğer ürünler etkilenmez.</Hint>}
      <Field label="Kısa not (isteğe bağlı)">
        <Textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} maxLength={400} placeholder={planning ? "Örn. Satın alma ekibini ara" : "Örn. Teknik çizim istediler"} />
      </Field>
      <Actions>
        <Button type="button" variant="outline" onClick={onDone}>
          Vazgeç
        </Button>
        <Button type="button" disabled={runner.pending} onClick={save}>
          {planning ? "Takibi kaydet" : closes ? "Kaydet ve kapat" : "Sonucu kaydet"}
        </Button>
      </Actions>
    </>
  );
}

export function ReleaseDialog({ row, runner, onDone }: { row: RowView; runner: Runner; onDone: () => void }) {
  const requestId = useRequestId();
  return (
    <>
      <Head title="Firma engelini kaldır?">
        <b>{row.name}</b> için tüm ürünlerdeki rakip engeli kalkar. Eski işler kapalı kalır; her fırsatı ayrı ayrı incelemeye alabilirsin.
      </Head>
      <Actions>
        <Button type="button" variant="outline" onClick={onDone}>
          Vazgeç
        </Button>
        <Button type="button" disabled={runner.pending} onClick={() => runner.run(() => liftRestrictionAction({ restrictionId: row.restricted!.id, requestId, confirmed: true }), { ok: "Engel kalktı. Önceki işler kapalı kaldı." }).then((ok) => ok && onDone())}>
          Engeli kaldır
        </Button>
      </Actions>
    </>
  );
}

export function SourceDialog({ row, link, onDone }: { row: RowView; link: LinkView; onDone: () => void }) {
  return (
    <>
      <Head title="Kaynak" />
      <Well>
        <b>{row.name}</b>
        <p className="mt-1 text-sm">{link.title}</p>
        <a href={link.url} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex items-center gap-1.5 text-sm text-green-700 underline underline-offset-[3px] dark:text-green-400">
          {link.url} <ExternalLink className="size-3.5" />
        </a>
        {link.date && <p className="text-muted-foreground mt-1 text-xs">{dayText(link.date)}</p>}
      </Well>
      <p className="text-muted-foreground text-sm">{row.why}</p>
      <Hint>Bağlantı yeni sekmede açılır. Kaynak alım kanıtı değildir; güncel ihtiyacı firmaya sor.</Hint>
      <Actions>
        <Button type="button" onClick={onDone}>
          Geri
        </Button>
      </Actions>
    </>
  );
}
