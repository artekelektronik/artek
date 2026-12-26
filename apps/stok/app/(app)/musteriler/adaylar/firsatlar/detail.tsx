"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, Copy, Lock, Mail, Phone } from "lucide-react";
import { Button } from "@artek/ui/components/button";
import { Input } from "@artek/ui/components/input";
import { Textarea } from "@artek/ui/components/textarea";
import type { Board, EventView, RowView } from "@/lib/opportunities";
import { blockReason, channelLabels, dayText, signalLabel, type Channel } from "@/lib/opportunity-labels";
import { approvedTextAction, historyAction, returnToReviewAction, saveDraftAction, approveDraftAction, withdrawApprovalAction } from "./actions";
import { displayClosed, targetOf, type Modal, type Runner } from "./board";
import { Cap, Hint, Tag, Well } from "./ui";

// The right-hand panel: one firm, why it is on the list, what to ask, and the actions of its stage.
export function Detail({
  row,
  board,
  canEdit,
  isAdmin,
  composing,
  setComposing,
  runner,
  stockWarning,
  onBack,
  onChoose,
  onTasks,
  open,
}: {
  row: RowView;
  board: Board;
  canEdit: boolean;
  isAdmin: boolean;
  composing: boolean;
  setComposing: (on: boolean) => void;
  runner: Runner;
  stockWarning: string | null;
  onBack: () => void;
  onChoose: () => void;
  onTasks: () => void;
  open: (m: Modal) => void;
}) {
  const work = board.work;
  const [subject, setSubject] = useState(row.subject);
  const [body, setBody] = useState(row.draftBody);
  const [checked, setChecked] = useState(false);
  const [copyStatus, setCopyStatus] = useState<React.ReactNode>(null);
  const locked = Boolean(row.restricted);
  const drafting = row.stage === "taslak" || composing;
  const target = targetOf(row, work);
  const version = row.opportunityId ? row.version : undefined;
  const newId = () => crypto.randomUUID();

  const draft = () =>
    runner
      .run(() => saveDraftAction({ target, requestId: newId(), expectedVersion: version }), row.stage === "takip" ? { ok: row.draftBody ? undefined : "Taslak hazırlandı." } : { ok: "Taslak hazırlandı.", tab: "taslak", lead: row.leadId })
      .then((ok) => ok && row.stage === "takip" && setComposing(true));
  const back = () => (composing ? setComposing(false) : runner.run(() => returnToReviewAction({ opportunityId: row.opportunityId!, requestId: newId(), expectedVersion: version }), { ok: "İncelemeye alındı.", tab: "incele", lead: row.leadId }));
  const approve = () =>
    runner
      .run(() => approveDraftAction({ opportunityId: row.opportunityId!, requestId: newId(), expectedVersion: row.version, subject, body, checked: true }), { ok: "Metin onaylandı. Gönderim yapılmadı.", ...(composing ? {} : { tab: "taslak", lead: row.leadId }) })
      .then((ok) => ok && composing && setComposing(true));
  const edit = () => runner.run(() => withdrawApprovalAction({ opportunityId: row.opportunityId!, requestId: newId(), expectedVersion: row.version })).then((ok) => ok && composing && setComposing(true));
  const reopen = () => runner.run(() => returnToReviewAction({ opportunityId: row.opportunityId!, requestId: newId(), expectedVersion: version }), { ok: "Tekrar incelemeye alındı.", tab: "incele", lead: row.leadId });
  // Text edits are kept on the server when the field loses focus, so a refresh never loses them. A change drops the approval.
  const keep = () => {
    if (!row.opportunityId || (subject === row.subject && body === row.draftBody)) return;
    void saveDraftAction({ target, requestId: newId(), expectedVersion: row.version, subject, body });
  };
  const copy = async (part: "subject" | "body") => {
    const r = await approvedTextAction(row.opportunityId!, row.draftVersion);
    if (r.error) {
      setCopyStatus(r.error);
      return;
    }
    const value = part === "subject" ? r.subject! : r.body!;
    const fallback = () =>
      setCopyStatus(
        <>
          Aşağıdaki seçili metni cihazından kopyalayabilirsin.
          <textarea readOnly rows={3} value={value} onFocus={(e) => e.currentTarget.select()} className="bg-background mt-2 w-full rounded-md border p-2 text-sm" />
        </>,
      );
    if (!navigator.clipboard) return fallback();
    navigator.clipboard.writeText(value).then(() => setCopyStatus(`${part === "subject" ? "Konu" : "Metin"} kopyalandı. E-posta gönderilmedi.`), fallback);
  };

  const status = locked
    ? { text: "Paylaşım engelli", tone: "amber" as const }
    : row.stage === "kapali"
      ? { text: "Kapalı", tone: "" as const }
      : drafting
        ? row.approved
          ? { text: "Metin onaylandı", tone: "green" as const }
          : { text: "Onay bekliyor", tone: "amber" as const }
        : row.stage === "takip"
          ? { text: "Takip planlandı", tone: "amber" as const }
          : { text: "Talep teyitsiz", tone: "amber" as const };

  const info = (
    <div className="bg-muted rounded-lg p-4">
      <Cap>Bu firma neden listede?</Cap>
      <p className="mt-1.5 text-sm leading-relaxed">{row.why}</p>
      {row.links.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5">
          {row.links.map((l, i) => (
            <button key={`${l.url}-${i}`} type="button" onClick={() => open({ kind: "source", row, link: l })} className="min-h-8 text-sm text-green-700 underline underline-offset-[3px] dark:text-green-400">
              {l.title}
            </button>
          ))}
        </div>
      )}
    </div>
  );
  const question = (
    <div className="mt-4 border-l-[3px] border-green-600 pl-4 dark:border-green-400">
      <Cap className="text-green-700 dark:text-green-400">İlk görüşmede sor</Cap>
      <p className="mt-1.5 text-base leading-snug font-medium">{row.question}</p>
    </div>
  );
  const channels = (
    <div className="text-muted-foreground mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-sm">
      {row.contact.email && (
        <span className="inline-flex items-center gap-2">
          <Mail className="size-4" /> {row.contact.email}
        </span>
      )}
      {row.contact.phone && (
        <span className="inline-flex items-center gap-2">
          <Phone className="size-4" /> {row.contact.phone}
        </span>
      )}
      {!row.contact.email && !row.contact.phone && (
        <span>
          Kurumsal kanal eklenmedi.{" "}
          <Link href={`/musteriler/adaylar?secili=${row.leadId}`} className="underline underline-offset-4">
            Aday kartını kontrol et
          </Link>
          .
        </span>
      )}
    </div>
  );
  const address = row.contact.email ? (
    <>
      Önerilen alıcı · {row.contact.email}
      <br />
      Gmail’de alıcıyı ve gönderen hesabı kontrol et.
    </>
  ) : (
    "Teyitli e-posta adresi yok. Göndermeden önce doğru adresi firmadan doğrula."
  );
  const lastContact = (
    <div className="mt-3 text-sm">
      {row.lastContact ? (
        <>
          <b>Son temas</b> · {dayText(row.lastContact.at.slice(0, 10))} · {channelLabels[row.lastContact.channel as Channel] ?? row.lastContact.channel} · {row.lastContact.outcome}
        </>
      ) : (
        "Henüz görüşme veya gönderim kaydedilmedi."
      )}
    </div>
  );

  const disabled = runner.pending;
  const decline = canEdit && (
    <Button type="button" variant="ghost" className="text-muted-foreground sm:mr-auto" disabled={disabled} onClick={() => open({ kind: "close", row })}>
      Uygun değil
    </Button>
  );
  const record = (primary = false) =>
    canEdit && (
      <Button type="button" variant={primary ? "default" : "outline"} disabled={disabled} onClick={() => open({ kind: "contact", row, mode: "record" })}>
        Görüştüm, sonucu ekle
      </Button>
    );
  const plan = canEdit && (
    <Button type="button" variant="outline" disabled={disabled} onClick={() => open({ kind: "contact", row, mode: "plan" })}>
      {row.stage === "takip" ? "Takibi düzenle" : "Takip planla"}
    </Button>
  );

  let main: React.ReactNode;
  let actions: React.ReactNode;
  if (locked) {
    main = (
      <div className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100">
        <div className="flex items-center gap-2 font-semibold">
          <Lock className="size-5" /> {blockReason}
        </div>
        <p className="mt-2">Bu firmayla tüm ürünlerde iletişim kapalı. Taslaklar kaldırıldı, takipler kapatıldı.</p>
        <p className="mt-2">Bu karar Gmail’deki mesajları veya daha önce kopyalanan metinleri değiştirmez.</p>
      </div>
    );
    actions = isAdmin && canEdit ? (
      <Button type="button" variant="outline" disabled={disabled} onClick={() => open({ kind: "release", row })}>
        Firma engelini kaldır
      </Button>
    ) : (
      <Hint>Engeli yalnızca bir yönetici kaldırabilir.</Hint>
    );
  } else if (row.lockedReason) {
    main = (
      <>
        <Well>
          <Cap>Durum</Cap>
          <b className="mt-1 block">{row.lockedReason}</b>
          <p className="text-muted-foreground mt-1 text-xs">
            {row.lockedReason === "Müşteri oldu" ? "Bu firma artık müşteri. Satış görüşmesi müşteri kartından sürer; burada yeni iş açılmaz." : "Aday arşivde. Geri almak için aday kartını kullan."}{" "}
            <Link href={`/musteriler/adaylar?secili=${row.leadId}`} className="underline underline-offset-4">
              Aday kartı
            </Link>
          </p>
        </Well>
        <div className="mt-4">{info}</div>
      </>
    );
    actions = null;
  } else if (row.stage === "incele") {
    main = (
      <>
        {info}
        {question}
        {channels}
        <Hint className="mt-3">{signalLabel(row.signal)} · Güncel alım teyitsiz.</Hint>
      </>
    );
    actions = (
      <>
        {decline}
        {plan}
        {record()}
        {canEdit && (
          <Button type="button" disabled={disabled} onClick={draft}>
            Taslak hazırla
          </Button>
        )}
      </>
    );
  } else if (drafting) {
    if (row.approved) {
      main = (
        <>
          <Hint>{address}</Hint>
          <div className="mt-3 rounded-lg border p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <Cap>Konu</Cap>
                <strong className="text-sm">{row.subject}</strong>
              </div>
              <Button type="button" variant="ghost" size="sm" className="text-muted-foreground" onClick={() => copy("subject")}>
                Konuyu kopyala
              </Button>
            </div>
            <div className="mt-3 text-sm leading-relaxed whitespace-pre-wrap">{row.draftBody}</div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
              {canEdit ? (
                <Button type="button" variant="ghost" size="sm" className="text-muted-foreground" disabled={disabled} onClick={edit}>
                  Düzenle
                </Button>
              ) : (
                <span />
              )}
              <Button type="button" onClick={() => copy("body")}>
                <Copy /> Metni kopyala
              </Button>
            </div>
          </div>
          <p aria-live="polite" className="text-muted-foreground mt-3 text-xs">
            {copyStatus ?? "Bu ekran e-posta göndermez. Gmail’de kendin gönderdikten sonra aşağıya kaydedebilirsin."}
          </p>
        </>
      );
      actions = (
        <>
          {decline}
          {composing ? (
            <Button type="button" variant="outline" disabled={disabled} onClick={() => setComposing(false)}>
              Takibe dön
            </Button>
          ) : (
            plan
          )}
          {record()}
          {canEdit && (
            <Button type="button" variant="outline" disabled={disabled} onClick={() => open({ kind: "contact", row, mode: "emailed" })}>
              Gmail’den gönderdim
            </Button>
          )}
        </>
      );
    } else {
      const ready = checked && subject.trim() && body.trim();
      main = (
        <>
          <Hint>{address}</Hint>
          <label className="mt-3 flex flex-col gap-1 text-sm">
            <span className="text-muted-foreground text-xs font-medium">Konu</span>
            <Input value={subject} maxLength={160} readOnly={!canEdit} onChange={(e) => { setSubject(e.target.value); setChecked(false); }} onBlur={keep} />
          </label>
          <label className="mt-3 flex flex-col gap-1 text-sm">
            <span className="text-muted-foreground text-xs font-medium">E-posta metni</span>
            <Textarea value={body} rows={6} maxLength={1600} readOnly={!canEdit} onChange={(e) => { setBody(e.target.value); setChecked(false); }} onBlur={keep} />
          </label>
          {canEdit && (
            <>
              <label className="mt-3 flex min-h-10 items-start gap-2.5 text-sm">
                <input type="checkbox" checked={checked} onChange={(e) => setChecked(e.target.checked)} className="mt-0.5 size-4 accent-green-700" />
                Firma bilgisini, konuyu ve metni kontrol ettim.
              </label>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <Button type="button" variant="ghost" size="sm" className="text-muted-foreground" disabled={disabled} onClick={back}>
                  {composing ? "Takibe dön" : "İncelemeye al"}
                </Button>
                <Button type="button" disabled={disabled || !ready} onClick={approve}>
                  <Check /> Metni onayla
                </Button>
              </div>
              <Hint className="mt-3">Onaydan sonra metni kopyalayabilirsin. Bu işlem e-posta göndermez.</Hint>
            </>
          )}
        </>
      );
      actions = (
        <>
          {decline}
          {plan}
          {record()}
        </>
      );
    }
  } else if (row.stage === "takip") {
    main = (
      <>
        <Well>
          <Cap>Takip tarihi</Cap>
          <h3 className="mt-1 text-base font-semibold">{dayText(row.followUpOn) || "Tarih yok"}</h3>
          {row.planNote && <p className="mt-1">{row.planNote}</p>}
        </Well>
        {lastContact}
        {!row.lastContact && question}
        {channels}
        <details className="mt-4 text-sm">
          <summary className="text-muted-foreground cursor-pointer">Firma gerekçesi ve kaynaklar</summary>
          <div className="mt-2">{info}</div>
        </details>
      </>
    );
    actions = (
      <>
        {decline}
        {plan}
        {record(true)}
        {canEdit && (
          <Button type="button" variant="outline" disabled={disabled} onClick={draft}>
            {row.draftBody ? "Taslağa dön" : "Taslak hazırla"}
          </Button>
        )}
      </>
    );
  } else {
    main = (
      <>
        <Well>
          <Cap>Kapanış nedeni</Cap>
          <b className="mt-1 block">{displayClosed(row, work.name)}</b>
        </Well>
        <div className="mt-4">{info}</div>
      </>
    );
    actions = canEdit && (
      <Button type="button" variant="outline" disabled={disabled} onClick={reopen}>
        İncelemeye geri al
      </Button>
    );
  }

  return (
    <>
      <div className="mb-3 flex items-center justify-between gap-2 min-[950px]:hidden">
        <Button type="button" variant="ghost" size="sm" onClick={onBack}>
          ← Listeye dön
        </Button>
        <Button type="button" variant="ghost" size="sm" className="text-muted-foreground max-w-[60%] truncate" onClick={onChoose}>
          {work.name}
        </Button>
      </div>
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h2 className="text-xl font-semibold tracking-tight">{row.name}</h2>
          <p className="text-muted-foreground mt-1 text-sm">
            {row.domain ?? "Site yok"} &nbsp;·&nbsp; {signalLabel(row.signal)}
          </p>
        </div>
        <Tag tone={status.tone} className="sm:whitespace-nowrap">
          {status.text}
        </Tag>
      </div>
      {!locked && row.otherOpenWork > 0 && (
        <Well className="mb-3">
          Bu firmanın başka bir çalışmada açık işi var.{" "}
          <button type="button" onClick={onTasks} className="font-medium underline underline-offset-4">
            İşleri gör
          </button>
        </Well>
      )}
      {!locked && stockWarning && row.stage !== "kapali" && (
        <Well tone="amber" className="mb-3">
          {stockWarning} · Yalnızca ihtiyaç sorusu hazırla. Stok sözü verme.
        </Well>
      )}
      {main}
      {actions && <div className="mt-5 flex flex-col gap-2 border-t pt-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">{actions}</div>}
      {row.opportunityId && <History opportunityId={row.opportunityId} version={row.version} />}
    </>
  );
}

// Who did what and when with this firm, read when opened.
function History({ opportunityId, version }: { opportunityId: string; version: number }) {
  const [events, setEvents] = useState<{ version: number; list: EventView[] } | null>(null);
  const load = () => {
    if (events?.version === version) return;
    historyAction(opportunityId).then((list) => setEvents({ version, list }));
  };
  return (
    <details className="mt-4 border-t pt-3 text-sm" onToggle={(e) => e.currentTarget.open && load()}>
      <summary className="cursor-pointer">
        <Cap className="inline">Geçmiş</Cap>
      </summary>
      {!events ? (
        <p className="text-muted-foreground mt-2 text-xs">Yükleniyor…</p>
      ) : (
        <ul className="mt-2 flex flex-col gap-1.5 text-[13px]">
          {events.list.map((e) => (
            <li key={e.id}>
              <span className="text-muted-foreground tabular-nums">{new Date(e.recordedAt).toLocaleString("tr-TR", { timeZone: "Europe/Istanbul", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" })}</span>{" "}
              {e.who && <span className="text-muted-foreground">{e.who} · </span>}
              {e.note ?? e.action}
              {e.channel && ` · ${channelLabels[e.channel as Channel] ?? e.channel}`}
              {e.outcome && ` · ${e.outcome}`}
              {e.followUpOn && ` · Takip ${dayText(e.followUpOn)}`}
              {e.source === "kullanici_beyani" && <span className="text-muted-foreground"> · Kullanıcı beyanı</span>}
            </li>
          ))}
        </ul>
      )}
    </details>
  );
}
