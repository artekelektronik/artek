// Müşteriler as a memory: every firm is in one of five states, told as a short story, with the gaps we still have to fill.
// Pure, no database, so tests import it directly. The rules are the owner's words (ADR-0013).
import { tlShort, type CustomerStatus } from "./finance-calc";
import { addDays, addMonths } from "./time";

export const hals = ["duzenli", "soguyor", "seyrek", "aranmali", "almadi"] as const;
export type Hal = (typeof hals)[number];
export const halLabels: Record<Hal, string> = {
  duzenli: "Düzenli alıyor",
  soguyor: "Soğuyor",
  seyrek: "Bir-iki kez aldı",
  aranmali: "Tekrar aranmalı",
  almadi: "Henüz almadı",
};
// What each box says under its number.
export const halWhy: Record<Hal, string> = {
  duzenli: "3+ sipariş, kendi ritminde. Bir şey yapmaya gerek yok.",
  soguyor: "Düzenliydi; kendi aralığının 1,5 katı geçti. Erken yakalanırsa geri gelir.",
  seyrek: "Ritmi yok, soğuyor denmez. 6 ay sonra bir kez \"işine yaradı mı\" sorulur.",
  aranmali: "Takip günü geldi ya da destede kartı var.",
  almadi: "Aday, site talebi ya da elle eklenen. İlk fatura kazanç.",
};

export const regularOrders = 3; // order days that give a firm a rhythm
export const coolFactor = 1.5; // idle beyond rhythm × this is "soğuyor"
export const askAfterDays = 180; // a one-off buyer gets one "işine yaradı mı" after this
export const gapRestDays = 30; // "Bilmiyorum" rests a firm's question this long
export const closedStatuses: CustomerStatus[] = ["siparis_geldi", "ilgilenmiyor", "kapandi"];

export const daysBetween = (from: string, to: string) => Math.round((Date.parse(`${to}T12:00:00Z`) - Date.parse(`${from}T12:00:00Z`)) / 86_400_000);
export const dayText = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("tr-TR", { day: "numeric", month: "long" });

// Average days between order days; null until the firm has enough of them to call it a rhythm.
export function rhythm(days: string[]): number | null {
  const sorted = [...new Set(days)].sort();
  if (sorted.length < regularOrders) return null;
  return Math.round(daysBetween(sorted[0], sorted[sorted.length - 1]) / (sorted.length - 1));
}

// "40 günde bir", "3 ayda bir", "yılda bir": the rhythm as people say it.
export function rhythmText(days: number) {
  if (days < 10) return "haftada bir";
  if (days < 45) return `${days} günde bir`;
  if (days < 330) return `${Math.max(2, Math.round(days / 30))} ayda bir`;
  return "yılda bir";
}

export type Facts = {
  days: string[]; // distinct invoice days
  status: CustomerStatus;
  nextFollowUpOn: string | null;
  openCard: boolean; // a deck card waits for this firm
};

export type State = { hal: Hal; idle: number | null; rhythm: number | null; reason: string };

// Which state a firm is in today, and the one line that says why.
export function halOf(f: Facts, today: string): State {
  const days = [...new Set(f.days)].sort();
  const lastOn = days[days.length - 1];
  const idle = lastOn ? daysBetween(lastOn, today) : null;
  const r = rhythm(days);
  if (!days.length) return { hal: "almadi", idle, rhythm: r, reason: "henüz fatura yok" };
  const due = Boolean(f.nextFollowUpOn && f.nextFollowUpOn <= today && !closedStatuses.includes(f.status));
  if (due || f.openCard) return { hal: "aranmali", idle, rhythm: r, reason: f.openCard ? "destede kartı var" : "takip günü geldi" };
  if (r !== null) {
    const limit = Math.round(r * coolFactor);
    return idle! > limit
      ? { hal: "soguyor", idle, rhythm: r, reason: `${idle} gün > ${r} × 1,5` }
      : { hal: "duzenli", idle, rhythm: r, reason: `${r} gün ritim, ${idle} gün geçti` };
  }
  const times = days.length === 1 ? "tek" : "iki";
  return { hal: "seyrek", idle, rhythm: r, reason: idle! >= askAfterDays ? `${times} alım, 6 ay doldu` : `${times} alım, ritmi yok` };
}

export type StoryFacts = Facts & {
  city: string;
  topProduct: string;
  groups: string[];
  sales: number | null; // null without the Finans paneli
  lastTalk: { on: string; text: string } | null;
};

// Two or three sentences about the firm, from our records only.
export function story(f: StoryFacts, s: State, today: string): string {
  const days = [...new Set(f.days)].sort();
  const lastOn = days[days.length - 1];
  const what = f.topProduct || f.groups[0] || "";
  const money = f.sales !== null && f.sales > 0 ? ` Toplam ${tlShort(f.sales)}.` : "";
  const parts: string[] = [];
  if (f.city) parts.push(`${f.city}.`);
  if (s.hal === "almadi") {
    parts.push("Henüz fatura yok.");
  } else if (s.rhythm !== null) {
    const verb = s.hal === "soguyor" ? "gelirdi" : "gelir";
    parts.push(`${days.length} kez aldı${what ? `, ${what}` : ""}; ${rhythmText(s.rhythm)} ${verb}, en son ${dayText(lastOn)}${s.hal === "soguyor" ? `; ${s.idle} gündür yok` : ""}.${money}`);
  } else {
    parts.push(`${days.length === 1 ? "Bir kez" : "İki kez"} aldı${what ? `, ${what}` : ""}, en son ${dayText(lastOn)}; ritmi yok.${money}`);
  }
  if (s.hal === "aranmali") parts.push(s.reason === "destede kartı var" ? "Bugün destede kartı var." : `Takip günü ${f.nextFollowUpOn! < today ? "geçti" : "bugün"} (${dayText(f.nextFollowUpOn!)}).`);
  if (f.lastTalk) parts.push(`Son konuşma ${dayText(f.lastTalk.on)}: "${excerpt(f.lastTalk.text)}"`);
  else if (s.hal !== "almadi") parts.push("Daha önce hiç yazılmadı ya da aranmadı.");
  return parts.join(" ");
}

const excerpt = (text: string, max = 80) => (text.length > max ? `${text.slice(0, max).trimEnd()}…` : text);

export const gapKeys = ["muhatap", "uretim", "konusma", "neden"] as const;
export type GapKey = (typeof gapKeys)[number];
export type Gap = { key: GapKey; label: string; ok: boolean; value: string | null };
export const gapQuestions: Record<GapKey, string> = {
  muhatap: "Bu firmada kiminle konuşuluyor?",
  uretim: "Bu firma ne üretiyor, bizden aldığını nerede kullanıyor?",
  konusma: "Bu firmayla en son ne konuşuldu? Bir cümle yeter.",
  neden: "Bu firma neden bizden almayı bıraktı?",
};
export const leftReasons = ["Proje bitti", "Fiyat", "Teslim süresi", "Rakibe geçti", "Firma kapandı", "Bilinmiyor"] as const;

// What we know and don't know about a firm; "neden" is asked only of a firm that went quiet.
export function gapsOf(c: { contactName: string | null; about: string | null; leftReason: string | null }, lastTalkOn: string | null, hal: Hal): Gap[] {
  const gaps: Gap[] = [
    { key: "muhatap", label: c.contactName ? `Muhatap: ${c.contactName}` : "Muhatap?", ok: Boolean(c.contactName), value: c.contactName },
    { key: "uretim", label: c.about ? `Üretiyor: ${excerpt(c.about, 40)}` : "Ne üretiyor?", ok: Boolean(c.about), value: c.about },
    { key: "konusma", label: lastTalkOn ? `Son konuşma: ${dayText(lastTalkOn)}` : "Son konuşma?", ok: Boolean(lastTalkOn), value: lastTalkOn },
  ];
  if (hal === "soguyor" || c.leftReason) gaps.push({ key: "neden", label: c.leftReason ? `Neden bıraktı: ${c.leftReason}` : "Neden bıraktı?", ok: Boolean(c.leftReason), value: c.leftReason });
  return gaps;
}

// A firm we "know": the person, what they make and the last talk are all written.
export const known = (gaps: Gap[]) => gaps.filter((g) => g.key !== "neden").every((g) => g.ok);

type Askable = { id: string; hal: Hal; sales: number; gaps: Gap[]; gapAskedOn: string | null };

// The day's one question: a cooling firm first, then the biggest buyers; a firm rests a month after being asked.
export function pickQuestion<T extends Askable>(rows: T[], today: string): { row: T; gap: Gap } | null {
  const rank: Record<Hal, number> = { soguyor: 0, duzenli: 1, aranmali: 2, seyrek: 3, almadi: 4 };
  const open = rows
    .filter((r) => r.gaps.some((g) => !g.ok && g.key !== "konusma") && (!r.gapAskedOn || daysBetween(r.gapAskedOn, today) >= gapRestDays))
    .sort((a, b) => rank[a.hal] - rank[b.hal] || b.sales - a.sales);
  const row = open[0];
  if (!row) return null;
  return { row, gap: row.gaps.find((g) => !g.ok && g.key !== "konusma")! };
}

type Buyer = { id: string; name: string; days: string[] };

// "Bu ay": firms that came back after going quiet, and firms that bought for the first time, in `month` (YYYY-MM).
export function monthReturns(buyers: Buyer[], month: string) {
  const from = `${month}-01`;
  const to = `${addMonths(month, 1)}-01`;
  const returned: { id: string; name: string; on: string; idle: number }[] = [];
  const first: { id: string; name: string; on: string }[] = [];
  for (const b of buyers) {
    const days = [...new Set(b.days)].sort();
    const inMonth = days.filter((d) => d >= from && d < to);
    if (!inMonth.length) continue;
    const before = days.filter((d) => d < inMonth[0]);
    if (!before.length) {
      first.push({ id: b.id, name: b.name, on: inMonth[0] });
      continue;
    }
    const s = halOf({ days: before, status: "aranacak", nextFollowUpOn: null, openCard: false }, addDays(inMonth[0], -1));
    // idle: how long the firm had been away when it bought again.
    if (s.hal === "soguyor" || (s.hal === "seyrek" && s.idle! >= askAfterDays)) returned.push({ id: b.id, name: b.name, on: inMonth[0], idle: daysBetween(before[before.length - 1], inMonth[0]) });
  }
  return { returned, first };
}

// "Bugün için tek öneri": two or more cooling firms that bought the same product can get the same short reminder.
export function suggestion(rows: { id: string; name: string; hal: Hal; topProduct: string }[]) {
  const by = new Map<string, { id: string; name: string }[]>();
  for (const r of rows) if (r.hal === "soguyor" && r.topProduct) by.set(r.topProduct, [...(by.get(r.topProduct) ?? []), { id: r.id, name: r.name }]);
  const best = [...by.entries()].sort((a, b) => b[1].length - a[1].length)[0];
  if (!best || best[1].length < 2) return null;
  return { product: best[0], firms: best[1], coolingCount: rows.filter((r) => r.hal === "soguyor").length };
}

// The sentence under the title.
export function ledeSentence(counts: Record<Hal, number>, boughtThisYear: number, lastReturn: { name: string; on: string } | null) {
  const total = hals.reduce((s, h) => s + counts[h], 0);
  if (!total) return "Henüz müşteri yok; faturalar yüklenince burada listelenir.";
  const parts = [`${counts.duzenli} düzenli alıyor`, `${counts.soguyor} soğuyor`, `${counts.seyrek} bir-iki kez aldı`, `${counts.aranmali} tekrar aranmalı`, `${counts.almadi} henüz almadı`];
  const back = lastReturn ? ` En son geri dönen: ${lastReturn.name}, ${dayText(lastReturn.on)}.` : "";
  return `${total} firma tanıyoruz; ${boughtThisYear} tanesi bu yıl aldı. ${parts.join(", ")}.${back}`;
}
