"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { ArrowRight, ArrowUp, CalendarPlus, Check, ChevronRight, FilePlus2, FileText, Loader2, Package, Paperclip, Phone, RotateCcw, Sparkles, UserPlus, type LucideIcon } from "lucide-react";
import { Button } from "@artek/ui/components/button";
import { cn } from "@artek/ui/lib/utils";
import { PromptInput, PromptInputAction, PromptInputActions, PromptInputTextarea } from "@/components/prompt-kit/prompt-input";
import { PromptSuggestion } from "@/components/prompt-kit/prompt-suggestion";
import type { ChatProposal, FollowUpProposal } from "@/db/schema";
import { addFollowUpAction } from "./actions";

export type BriefItem = { tone: keyof typeof tones; icon: keyof typeof icons; text: string; href?: string; action: string };
export type Message = { id: string; role: "user" | "assistant"; text: string; proposals: ChatProposal[]; error?: boolean };
// A chip under the box: `prompt` fills the box (ending in ": " so the person finishes it) or is sent as it is; `upload` picks a PDF.
export type Suggestion = { label: string; prompt?: string; upload?: true };

// Apple-style coloured icon tiles, one colour per kind of news.
const tones = { green: "bg-green-500", amber: "bg-amber-500", sky: "bg-sky-500", violet: "bg-violet-500" };
const icons: Record<string, LucideIcon> = { takip: Phone, geri: RotateCcw, aday: UserPlus, fatura: FileText };

const isFollowUp = (p: ChatProposal): p is FollowUpProposal => !("type" in p);

export function AssistantBox({
  suggestions,
  brief,
  canFollowUp,
  canUpload,
  today,
  initial,
  earlierDays,
  followUps,
}: {
  suggestions: Suggestion[];
  brief: BriefItem[];
  canFollowUp: boolean;
  canUpload: boolean;
  today: string;
  initial: Message[];
  earlierDays: { day: string; messages: Message[] }[];
  followUps: Record<string, string>;
}) {
  const [messages, setMessages] = useState<Message[]>(initial);
  const [draft, setDraft] = useState("");
  const [pending, start] = useTransition();
  const [uploading, setUploading] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  const file = useRef<HTMLInputElement>(null);
  const seq = useRef(0); // keys for messages not saved yet
  const router = useRouter();
  useEffect(() => {
    if (messages.length) end.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, pending]);

  const send = (text: string) => {
    const question = text.trim();
    if (!question || pending) return;
    const asked: Message = { id: `soru-${++seq.current}`, role: "user", text: question, proposals: [] };
    setMessages([...messages.filter((m) => !m.error), asked]);
    setDraft("");
    // A failed question isn't saved: it comes back to the box so it can be sent again.
    const failed = (text: string) => {
      setMessages((m) => [...m.filter((x) => x.id !== asked.id), { id: `hata-${++seq.current}`, role: "assistant", text, proposals: [], error: true }]);
      setDraft(question);
    };
    start(async () => {
      try {
        const response = await fetch("/api/sohbet", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ question }) });
        const json = await response.json();
        if (!response.ok) return failed(json.error);
        setMessages((m) => [...m, { id: json.id, role: "assistant", text: json.text, proposals: json.proposals }]);
      } catch {
        failed("Bağlantı koptu; birazdan tekrar deneyin.");
      }
    });
  };

  // A PDF Fatura goes in as on Faturalar: it waits as taslak, and its review sheet opens there.
  async function upload(pdf: File) {
    setUploading(true);
    try {
      const body = new FormData();
      body.set("file", pdf);
      const response = await fetch("/api/faturalar", { method: "POST", body });
      const json = await response.json();
      if (!response.ok || json.status === "okunamadi") toast.error(`${pdf.name} okunamadı`, { description: json.error ?? json.reason });
      else if (json.status === "tekrar" && !json.pdfAdded) toast.error(`${json.number} zaten yüklü`, { action: { label: "Aç", onClick: () => router.push(`/faturalar?fatura=${json.id}`) } });
      else router.push(`/faturalar?fatura=${json.id}`);
    } catch {
      toast.error("Bağlantı koptu; dosyayı tekrar yükleyin.");
    } finally {
      setUploading(false);
    }
  }

  const pick = (s: Suggestion) => {
    if (s.upload) return file.current?.click();
    if (s.prompt?.endsWith(": ")) return setDraft(s.prompt);
    if (s.prompt) send(s.prompt);
  };

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      {messages.length > 0 && (
        <div className="flex flex-col gap-4">
          <Thread messages={messages} canFollowUp={canFollowUp} today={today} followUps={followUps} />
          {pending && (
            <div className="flex gap-3">
              <Avatar />
              <p className="bg-muted text-muted-foreground animate-pulse rounded-2xl rounded-tl-md px-4 py-2.5 text-sm">Kayıtlara bakıyor…</p>
            </div>
          )}
          <div ref={end} />
        </div>
      )}

      <div className="sticky bottom-4 flex flex-col gap-3">
        <PromptInput value={draft} onValueChange={setDraft} onSubmit={() => send(draft)} isLoading={pending} className="bg-card shadow-sm focus-within:border-violet-400">
          <PromptInputTextarea placeholder="Ne yapmak istersiniz? ör. “ABC Elektronik’e 100 adet T-25 nüve için proforma kes”" aria-label="Asistana mesaj" />
          <PromptInputActions className="justify-between px-1 pt-1">
            {canUpload ? (
              <PromptInputAction tooltip="PDF fatura ekle">
                <Button type="button" variant="ghost" size="icon" className="size-8 rounded-full" disabled={uploading} onClick={() => file.current?.click()} aria-label="PDF fatura ekle">
                  {uploading ? <Loader2 className="animate-spin" /> : <Paperclip />}
                </Button>
              </PromptInputAction>
            ) : (
              <span />
            )}
            <Button type="button" size="icon" disabled={pending || !draft.trim()} onClick={() => send(draft)} className="size-8 rounded-full bg-blue-600 text-white hover:bg-blue-700" aria-label="Gönder">
              <ArrowUp />
            </Button>
          </PromptInputActions>
        </PromptInput>
        <input
          ref={file}
          type="file"
          accept=".pdf,application/pdf"
          hidden
          onChange={(e) => {
            const pdf = e.target.files?.[0];
            e.target.value = "";
            if (pdf) void upload(pdf);
          }}
        />
        {messages.length === 0 && (
          <div className="flex flex-wrap justify-center gap-2">
            {suggestions.map((s) => (
              <PromptSuggestion key={s.label} size="sm" onClick={() => pick(s)}>
                {s.label}
              </PromptSuggestion>
            ))}
          </div>
        )}
      </div>

      {brief.length > 0 && (
        <section className="flex flex-col gap-1 rounded-2xl border p-3">
          <h2 className="text-muted-foreground px-2 pb-1 text-xs font-medium">Sabah özeti</h2>
          {brief.map((b) => {
            const Icon = icons[b.icon];
            const body = (
              <>
                <span className={cn("flex size-7 shrink-0 items-center justify-center rounded-lg text-white", tones[b.tone])}>
                  <Icon className="size-3.5" aria-hidden />
                </span>
                <span className="flex-1 text-sm leading-relaxed">{b.text}</span>
                {b.href && <ChevronRight className="text-muted-foreground size-4 shrink-0" aria-label={b.action} />}
              </>
            );
            return b.href ? (
              <Link key={b.icon} href={b.href} className="hover:bg-muted/60 flex items-center gap-3 rounded-xl p-2">
                {body}
              </Link>
            ) : (
              <div key={b.icon} className="flex items-center gap-3 rounded-xl p-2">
                {body}
              </div>
            );
          })}
        </section>
      )}

      {earlierDays.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="text-muted-foreground px-1 text-xs font-medium">Önceki günler</h2>
          {earlierDays.map((d) => (
            <details key={d.day} className="group bg-card rounded-xl border">
              <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-3 text-sm [&::-webkit-details-marker]:hidden">
                <ChevronRight className="text-muted-foreground size-4 transition-transform group-open:rotate-90" aria-hidden />
                <span className="font-medium">{dayLabel(d.day)}</span>
                <span className="text-muted-foreground truncate">· {d.messages.find((m) => m.role === "user")?.text}</span>
              </summary>
              <div className="flex flex-col gap-4 border-t p-4">
                <Thread messages={d.messages} canFollowUp={canFollowUp} today={today} followUps={followUps} />
              </div>
            </details>
          ))}
        </section>
      )}
    </div>
  );
}

// One conversation: the person's questions on the right, the assistant's answers with their buttons on the left.
function Thread({ messages, canFollowUp, today, followUps }: { messages: Message[]; canFollowUp: boolean; today: string; followUps: Record<string, string> }) {
  return messages.map((m) =>
    m.role === "user" ? (
      <p key={m.id} className="max-w-[85%] self-end rounded-2xl rounded-br-md bg-blue-600 px-4 py-2.5 text-sm whitespace-pre-wrap text-white">
        {m.text}
      </p>
    ) : (
      <div key={m.id} className="flex max-w-[92%] gap-3">
        <Avatar />
        <div className="flex min-w-0 flex-col gap-2">
          <p className={cn("rounded-2xl rounded-tl-md px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap", m.error ? "bg-red-50 text-red-900 dark:bg-red-950/50 dark:text-red-100" : "bg-muted")}>{m.text}</p>
          {m.proposals.map((p, i) =>
            isFollowUp(p) ? (
              <FollowUp key={`${p.customerId}-${p.on}`} p={p} canEdit={canFollowUp} today={today} added={followUps[p.customerId] === p.on} />
            ) : (
              <Opens key={i} p={p} href={p.type === "sayfa" ? p.href : p.type === "fatura" ? `/faturalar?elle=${p.draft.mode}&taslak=${m.id}~${i}` : `/urunler?taslak=${m.id}~${i}`} />
            ),
          )}
        </div>
      </div>
    ),
  );
}

// A filled form or a screen: the button only opens it; saving is done there.
function Opens({ p, href }: { p: Exclude<ChatProposal, FollowUpProposal>; href: string }) {
  const [Icon, title, note, action] =
    p.type === "fatura"
      ? [FilePlus2, p.title, `${p.draft.lines.length} satır · kontrol edip kaydedin`, "Formu aç"]
      : p.type === "urun"
        ? [Package, p.title, `${p.draft.code} · ${p.draft.category} · kontrol edip oluşturun`, "Formu aç"]
        : [ArrowRight, p.label, p.href, "Git"];
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-sky-200 bg-sky-50/60 px-3 py-2.5 dark:border-sky-900 dark:bg-sky-950/30">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-sky-500 text-white">
        <Icon className="size-4" aria-hidden />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-sm font-medium">{title}</span>
        <span className="text-muted-foreground truncate text-xs">{note}</span>
      </span>
      <Button asChild size="sm">
        <Link href={href}>{action}</Link>
      </Button>
    </div>
  );
}

function Avatar() {
  return (
    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-sky-500 text-white">
      <Sparkles className="size-3.5" aria-hidden />
    </span>
  );
}

const dayLabel = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("tr-TR", { day: "numeric", month: "long", weekday: "long" });

// "Takiplere ekle": nothing is saved until the person clicks.
function FollowUp({ p, canEdit, today, added }: { p: FollowUpProposal; canEdit: boolean; today: string; added: boolean }) {
  const [state, setState] = useState<{ error?: string; saved?: boolean } | undefined>(added ? { saved: true } : undefined);
  const [pending, start] = useTransition();
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-green-200 bg-green-50/60 px-3 py-2.5 dark:border-green-900 dark:bg-green-950/30">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-green-500 text-white">
        <CalendarPlus className="size-4" aria-hidden />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-sm font-medium">{p.name}</span>
        <span className="text-muted-foreground text-xs">
          {p.kind === "arama" ? "Arama" : "E-posta"} · {dayLabel(p.on)} · {p.why}
        </span>
      </span>
      {state?.saved ? (
        <span className="flex basis-full items-center gap-1 pl-11 text-xs font-medium text-green-700 dark:text-green-400">
          <Check className="size-4" />
          {p.on > today ? "Eklendi; o sabah Takipler’de hazır olur" : "Eklendi; Takipler’de “Daha fazla öneri hazırla” ile hemen hazırlanır"}
        </span>
      ) : canEdit ? (
        <Button type="button" size="sm" disabled={pending} onClick={() => start(async () => setState(await addFollowUpAction(p.customerId, p.kind, p.on)))}>
          Takiplere ekle
        </Button>
      ) : null}
      {state?.error && <span className="text-destructive basis-full text-xs">{state.error}</span>}
    </div>
  );
}
