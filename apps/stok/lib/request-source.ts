// Client-safe: how a Talep reached us and where the customer says they found us. No database import.

// The way the request arrived. The site form sets "form"; the rest are typed in by whoever took the call or message.
export const requestChannels = ["form", "telefon", "whatsapp", "eposta", "magaza"] as const;
export type RequestChannel = (typeof requestChannels)[number];
export const requestChannelLabels: Record<RequestChannel, string> = { form: "Site formu", telefon: "Telefon", whatsapp: "WhatsApp", eposta: "E-posta", magaza: "Mağazaya geldi" };

// The answer to "Bize nereden ulaştınız?". "site" covers Google, the website and AI assistants: anything that started on ferritnuve.com.
// "karakoy": walked into or called the Karaköy shop; written by the "+ Geldi / aradı" button on Satış.
export const requestSources = ["site", "eski-musteri", "tavsiye", "fuar", "karakoy", "diger"] as const;
export type RequestSource = (typeof requestSources)[number];
export const requestSourceLabels: Record<RequestSource, string> = {
  site: "Google / web sitesi",
  "eski-musteri": "Eski müşteri",
  tavsiye: "Tavsiye",
  fuar: "Fuar veya etkinlik",
  karakoy: "Karaköy mağaza",
  diger: "Diğer",
};

export type SourceCounted = { channel: string; source: string | null; createdAt: Date };

// One month's answer to "gelen taleplerin yüzde kaçı siteden?". A form request came from the site whatever was asked;
// for the rest the customer's answer counts, and a request nobody asked stays "sorulmadı" so the share is never flattered.
export function monthSummary(rows: SourceCounted[], month: string) {
  const inMonth = rows.filter((r) => istanbulMonth(r.createdAt) === month);
  const fromSite = inMonth.filter((r) => r.channel === "form" || r.source === "site").length;
  const unasked = inMonth.filter((r) => r.channel !== "form" && r.source === null).length;
  const bySource: Partial<Record<RequestSource, number>> = {};
  for (const r of inMonth) {
    const key: RequestSource | null = r.channel === "form" ? "site" : requestSources.includes(r.source as RequestSource) ? (r.source as RequestSource) : null;
    if (key) bySource[key] = (bySource[key] ?? 0) + 1;
  }
  return { total: inMonth.length, fromSite, unasked, bySource, siteShare: inMonth.length ? Math.round((fromSite / inMonth.length) * 100) : null };
}

// "2026-12" for a moment, in Istanbul time.
export function istanbulMonth(at: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul", year: "numeric", month: "2-digit" }).formatToParts(at);
  const get = (type: string) => parts.find((p) => p.type === type)!.value;
  return `${get("year")}-${get("month")}`;
}

export function monthLabel(month: string) {
  const [year, m] = month.split("-").map(Number);
  return new Intl.DateTimeFormat("tr-TR", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(year, m - 1, 1)));
}
