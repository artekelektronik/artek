"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { Button } from "@artek/ui/components/button";
import { Input } from "@artek/ui/components/input";
import { Label } from "@artek/ui/components/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@artek/ui/components/select";
import { Textarea } from "@artek/ui/components/textarea";
import { cn } from "@artek/ui/lib/utils";
import { FormDialog } from "@/components/form-dialog";
import { FormSheet, SheetActions } from "@/components/form-sheet";
import { toastResult } from "@/components/form-status";
import { monthLabel, requestChannelLabels, requestSourceLabels, requestSources, type RequestChannel, type RequestSource } from "@/lib/request-source";
import { requestStatusLabels } from "@/lib/request-status";
import type { ManualRequestInput } from "@/lib/requests";
import { addRequestAction, deleteRequestAction, setRequestSourceAction, setRequestStatusAction } from "./actions";

type Status = keyof typeof requestStatusLabels;
export type RequestRow = {
  id: string;
  name: string;
  contact: string;
  message: string;
  subject: string | null;
  productCode: string | null;
  pageUrl: string | null;
  locale: string;
  photoUrl: string | null;
  channel: string;
  source: string | null;
  status: Status;
  statusBy: string | null;
  statusAt: string | null;
  createdAt: string;
};
// One month's count: how many requests, how many started on the site, how many were never asked.
export type MonthSummary = { month: string; total: number; fromSite: number; unasked: number; siteShare: number | null };

const tones: Record<Status, string> = {
  yeni: "bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-200",
  yanitlandi: "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-200",
  kapandi: "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200",
};
const filters = [
  { key: "yeni", label: "Yeni" },
  { key: "tumu", label: "Tümü" },
] as const;
const manualChannels: Exclude<RequestChannel, "form">[] = ["telefon", "whatsapp", "eposta"];

// An email address or a phone number, as the visitor typed it.
const contactHref = (contact: string) => (contact.includes("@") ? `mailto:${contact}` : `tel:${contact.replace(/[^\d+]/g, "")}`);
const channelLabel = (channel: string) => requestChannelLabels[channel as RequestChannel] ?? channel;

export function RequestsBoard({ rows, canEdit, months }: { rows: RequestRow[]; canEdit: boolean; months: MonthSummary[] }) {
  const [filter, setFilter] = useState<(typeof filters)[number]["key"]>("yeni");
  const [pending, startTransition] = useTransition();
  const [deleting, setDeleting] = useState<RequestRow | null>(null);
  const router = useRouter();
  const shown = filter === "yeni" ? rows.filter((r) => r.status === "yeni") : rows;
  const mark = (id: string, status: Status) => startTransition(async () => void toastResult(await setRequestStatusAction(id, status)));
  const setSource = (id: string, source: RequestSource) => startTransition(async () => void toastResult(await setRequestSourceAction(id, source), "Kaynak kaydedildi."));

  return (
    <div className="space-y-4">
      <SourceSummary months={months} />
      <div className="flex flex-wrap gap-2">
        {filters.map((f) => (
          <Button key={f.key} size="sm" variant={filter === f.key ? "default" : "outline"} onClick={() => setFilter(f.key)}>
            {f.label} ({f.key === "yeni" ? rows.filter((r) => r.status === "yeni").length : rows.length})
          </Button>
        ))}
        {canEdit && <AddRequestSheet />}
      </div>
      {shown.length === 0 && <p className="rounded-lg border p-6 text-muted-foreground">{filter === "yeni" ? "Yanıt bekleyen talep yok." : "Henüz talep gelmedi."}</p>}
      <ul className="space-y-3">
        {shown.map((r) => (
          <li key={r.id} className="rounded-lg border bg-card p-4">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <b className="text-base">{r.name}</b>
              <a href={contactHref(r.contact)} className="underline underline-offset-4">
                {r.contact}
              </a>
              <span className={cn("rounded-full px-2 py-0.5 text-xs font-semibold", tones[r.status])}>{requestStatusLabels[r.status]}</span>
              <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-semibold text-muted-foreground">{channelLabel(r.channel)}</span>
              {r.locale === "en" && <span className="rounded-full bg-violet-100 px-2 py-0.5 text-xs font-semibold text-violet-800 dark:bg-violet-950 dark:text-violet-200">İngilizce</span>}
              <span className="ml-auto text-sm text-muted-foreground">{r.createdAt}</span>
            </div>
            {r.subject && (
              <p className="mt-2 text-sm">
                <span className="text-muted-foreground">Konu:</span> {r.subject}
                {r.productCode && <> · Kod: <b>{r.productCode}</b></>}
              </p>
            )}
            <p className="mt-2 whitespace-pre-line break-words">{r.message}</p>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
              {r.photoUrl && (
                <a href={r.photoUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                  Fotoğrafı aç
                </a>
              )}
              {r.pageUrl && (
                <a href={r.pageUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                  Yazdığı sayfa
                </a>
              )}
              <span className="flex items-center gap-2">
                <span className="text-muted-foreground">Nereden ulaştı:</span>
                {canEdit ? (
                  <Select value={r.source ?? ""} onValueChange={(v) => setSource(r.id, v as RequestSource)} disabled={pending}>
                    <SelectTrigger size="sm" className={cn("h-8", !r.source && r.channel !== "form" && "border-amber-500")} aria-label="Bize nereden ulaştınız?">
                      <SelectValue placeholder={r.channel === "form" ? "Site formu" : "Sorun ve seçin"} />
                    </SelectTrigger>
                    <SelectContent>
                      {requestSources.map((s) => (
                        <SelectItem key={s} value={s}>
                          {requestSourceLabels[s]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <span>{r.source ? requestSourceLabels[r.source as RequestSource] : r.channel === "form" ? "Site formu" : "sorulmadı"}</span>
                )}
              </span>
              {r.statusAt && (
                <span className="text-muted-foreground">
                  {requestStatusLabels[r.status]}: {r.statusBy ?? "?"}, {r.statusAt}
                </span>
              )}
              {canEdit && (
                <span className="ml-auto flex gap-2">
                  {r.status === "yeni" ? (
                    <>
                      <Button size="sm" disabled={pending} onClick={() => mark(r.id, "yanitlandi")}>
                        Yanıtlandı
                      </Button>
                      <Button size="sm" variant="outline" disabled={pending} onClick={() => mark(r.id, "kapandi")}>
                        Kapat
                      </Button>
                    </>
                  ) : (
                    <Button size="sm" variant="outline" disabled={pending} onClick={() => mark(r.id, "yeni")}>
                      Yeniden aç
                    </Button>
                  )}
                  <Button size="sm" variant="ghost" className="text-destructive" disabled={pending} onClick={() => setDeleting(r)} aria-label="Talebi sil">
                    <Trash2 /> Sil
                  </Button>
                </span>
              )}
            </div>
          </li>
        ))}
      </ul>
      <FormDialog
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
        className="sm:max-w-md"
        title="Talep silinsin mi?"
        description={deleting ? `${deleting.name} · ${deleting.createdAt}. Deneme kayıtları ve yanlış girişler için; kalıcı olarak silinir, aylık sayımdan düşer, İşlem geçmişinde izi kalır.` : ""}
        submitLabel="Sil"
        pendingLabel="Siliniyor…"
        destructive
        onSubmit={async () => {
          if (!deleting) return false;
          const ok = toastResult(await deleteRequestAction(deleting.id), "Talep silindi.");
          if (ok) {
            setDeleting(null);
            router.refresh();
          }
          return ok;
        }}
      />
    </div>
  );
}

// This month and last: how many requests came, and what share started on the site.
function SourceSummary({ months }: { months: MonthSummary[] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {months.map((m) => (
        <div key={m.month} className="rounded-lg border bg-card p-4">
          <p className="text-sm text-muted-foreground">{monthLabel(m.month)}</p>
          {m.total === 0 ? (
            <p className="mt-1">Talep yok.</p>
          ) : (
            <>
              <p className="mt-1 text-lg">
                <b className="tabular-nums">{m.total}</b> talep, <b className="tabular-nums">{m.fromSite}</b> tanesi siteden
                {m.siteShare !== null && <span className="text-muted-foreground"> (%{m.siteShare})</span>}
              </p>
              {m.unasked > 0 && (
                <p className="text-sm text-amber-700 dark:text-amber-300">
                  {m.unasked} talepte &quot;Bize nereden ulaştınız?&quot; sorulmadı; sorulana kadar siteden sayılmaz.
                </p>
              )}
            </>
          )}
        </div>
      ))}
    </div>
  );
}

// A request that came by phone, WhatsApp or email, typed in by whoever took it.
function AddRequestSheet() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const empty: ManualRequestInput = { name: "", contact: "", message: "", subject: "", channel: "telefon", source: undefined };
  const [values, setValues] = useState<ManualRequestInput>(empty);
  const set = <K extends keyof ManualRequestInput>(key: K, value: ManualRequestInput[K]) => setValues((v) => ({ ...v, [key]: value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const ok = toastResult(await addRequestAction(values), "Talep eklendi.");
    setSaving(false);
    if (!ok) return;
    setValues(empty);
    setOpen(false);
    router.refresh();
  }

  return (
    <FormSheet
      open={open}
      onOpenChange={setOpen}
      trigger={
        <Button size="sm" variant="outline" className="ml-auto">
          Talep ekle
        </Button>
      }
      title="Talep ekle"
      description="Telefonla, WhatsApp'tan veya e-postayla gelen bir teklif talebi. Görüşmenin sonunda sorun: Bize nereden ulaştınız?"
    >
      <form onSubmit={submit} className="flex min-h-full flex-col gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor="talep-kanal">Nasıl geldi</Label>
            <Select value={values.channel} onValueChange={(v) => set("channel", v as ManualRequestInput["channel"])}>
              <SelectTrigger id="talep-kanal" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {manualChannels.map((c) => (
                  <SelectItem key={c} value={c}>
                    {requestChannelLabels[c]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="talep-kaynak">Bize nereden ulaştınız?</Label>
            <Select value={values.source ?? ""} onValueChange={(v) => set("source", v as RequestSource)}>
              <SelectTrigger id="talep-kaynak" className="w-full">
                <SelectValue placeholder="Sorulmadı" />
              </SelectTrigger>
              <SelectContent>
                {requestSources.map((s) => (
                  <SelectItem key={s} value={s}>
                    {requestSourceLabels[s]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="talep-ad">Ad veya firma</Label>
            <Input id="talep-ad" value={values.name} onChange={(e) => set("name", e.target.value)} required />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="talep-iletisim">Telefon veya e-posta</Label>
            <Input id="talep-iletisim" value={values.contact} onChange={(e) => set("contact", e.target.value)} required />
          </div>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="talep-konu">Konu (isteğe bağlı)</Label>
          <Input id="talep-konu" value={values.subject ?? ""} onChange={(e) => set("subject", e.target.value)} placeholder="Ör. ETD44 flyback trafo" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="talep-ihtiyac">İhtiyaç</Label>
          <Textarea id="talep-ihtiyac" rows={4} value={values.message} onChange={(e) => set("message", e.target.value)} required placeholder="Ne istedi, kaç adet, ne zaman" />
        </div>
        <SheetActions>
          <Button type="button" variant="outline" onClick={() => setOpen(false)}>
            Vazgeç
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? "Kaydediliyor…" : "Kaydet"}
          </Button>
        </SheetActions>
      </form>
    </FormSheet>
  );
}
