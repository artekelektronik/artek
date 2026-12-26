// Deste: the pure rules behind Satış · Genel bakış. No database import, so client forms and tests can load it.
// One card is one thing to do today; the only rule is "gelen talebe ve teklife aynı gün cevap".

import type { DeckCheck } from "../db/schema";

export const deckKinds = ["talep", "teklif", "tekrar_alim", "geri_kazan", "sessiz", "aday"] as const;
export type DeckKind = (typeof deckKinds)[number];
export type DeckOwner = "yazi" | "telefon";
export type DeckStatus = "bekliyor" | "gonderildi" | "arandi" | "sonra" | "atlandi";

export const deckKindLabels: Record<DeckKind, string> = {
  talep: "Gelen talep",
  teklif: "Teklif takibi",
  tekrar_alim: "Tekrar alım",
  geri_kazan: "Geri kazan",
  sessiz: "Sessiz kalan",
  aday: "Aday",
};
export const deckKindTitles: Record<DeckKind, string> = {
  talep: "Talebe bugün cevap ver",
  teklif: "Teklifin peşine düş",
  tekrar_alim: "Tekrar alım vakti",
  geri_kazan: "Geri kazan",
  sessiz: "Sessizliği boz",
  aday: "Adayı ara",
};
// Rough minutes a card takes; the header adds them up as "yaklaşık N dakika kaldı".
export const deckMinutes: Record<DeckKind, number> = { talep: 3, teklif: 2, tekrar_alim: 2, geri_kazan: 3, sessiz: 2, aday: 3 };

export const skipReasons = { ilgisiz: "İlgisiz", zaten_yapildi: "Zaten yapıldı", yanlis_firma: "Yanlış firma" } as const;
export type SkipReason = keyof typeof skipReasons;
// What a call came to; the same values the Takipler outcomes use.
export const callOutcomes = { cevap_geldi: "Cevap geldi", cevap_yok: "Ulaşılamadı", ilgilenmiyor: "İlgilenmiyor" } as const;
export type CallOutcome = keyof typeof callOutcomes;
export const quoteOutcomeLabels = { siparis: "Sipariş oldu", olmadi: "Olmadı" } as const;

export const deckLimit = 8; // cards a day, at most
export const adayWeekLimit = 2; // Aday cards a week, at most
export const recontactDays = 14; // never write to the same firm twice within this
export const quoteSilentDays = 3; // a sent teklif with no answer comes back after this
export const silentAfterDays = 14; // a site request answered this long ago with nothing since
export const repeatDueShare = 0.9; // a repeat buyer is due at this share of its usual interval
export const overdueAfterDays = 30; // an unpaid invoice older than this counts as vadesi geçmiş
export const orderWithinDays = 30; // an invoice this soon after a card counts as the card's result

const rank: Record<DeckKind, number> = { talep: 0, teklif: 1, tekrar_alim: 2, geri_kazan: 3, sessiz: 4, aday: 5 };

// Fixed order: what waits with us first (talep, teklif), then the chances. Within a kind, the oldest first.
export function orderDeck<T extends { kind: DeckKind; forDay: string; createdAt: Date }>(cards: T[]): T[] {
  return [...cards].sort((a, b) => rank[a.kind] - rank[b.kind] || a.forDay.localeCompare(b.forDay) || a.createdAt.getTime() - b.createdAt.getTime());
}

export const daysBetween = (from: string, to: string) => Math.round((Date.parse(`${to}T12:00:00Z`) - Date.parse(`${from}T12:00:00Z`)) / 86_400_000);

export type OrderLine = { customerId: string; productName: string; issuedOn: string; quantity: number };
export type RepeatDue = { customerId: string; productName: string; orders: number; avgDays: number; sinceDays: number; lastOn: string; usualQuantity: number };

// Who is due to buy again: per customer and product, the average days between order dates (three orders at least),
// due once `share` of it has passed and not past one and a half times it (later than that is a Geri kazan matter).
// One line per customer, the product bought most often.
export function repeatDue(lines: OrderLine[], today: string, share = repeatDueShare): RepeatDue[] {
  const groups = new Map<string, { customerId: string; productName: string; days: Map<string, number> }>();
  for (const l of lines) {
    const key = `${l.customerId}\u0000${l.productName}`;
    const g = groups.get(key) ?? { customerId: l.customerId, productName: l.productName, days: new Map() };
    g.days.set(l.issuedOn, (g.days.get(l.issuedOn) ?? 0) + l.quantity);
    groups.set(key, g);
  }
  const due: RepeatDue[] = [];
  for (const g of groups.values()) {
    const days = [...g.days.keys()].sort();
    if (days.length < 3) continue;
    const avgDays = daysBetween(days[0], days[days.length - 1]) / (days.length - 1);
    if (avgDays < 7) continue; // several deliveries of one job, not a rhythm
    const lastOn = days[days.length - 1];
    const sinceDays = daysBetween(lastOn, today);
    if (sinceDays < share * avgDays || sinceDays > avgDays * 1.5) continue;
    const quantities = [...g.days.values()].sort((a, b) => a - b);
    due.push({ customerId: g.customerId, productName: g.productName, orders: days.length, avgDays: Math.round(avgDays), sinceDays, lastOn, usualQuantity: quantities[Math.floor(quantities.length / 2)] });
  }
  const best = new Map<string, RepeatDue>();
  for (const d of due) {
    const b = best.get(d.customerId);
    if (!b || d.orders > b.orders || (d.orders === b.orders && d.sinceDays / d.avgDays > b.sinceDays / b.avgDays)) best.set(d.customerId, d);
  }
  return [...best.values()].sort((a, b) => b.orders - a.orders || b.sinceDays / b.avgDays - a.sinceDays / a.avgDays);
}

export type CheckInput = {
  price?: { unitPrice: number | null; unitCost: number | null; missing: number } | null; // teklif: what it sells for against what it costs
  restricted: string | null; // why this firm should not be written to, if so
  lastContactDays: number | null; // days since we last wrote to or called this firm; null: never
  stock?: { productCode: string; needed: number | null; available: number } | null;
  overdue?: { count: number; amount: number | null } | null; // unpaid invoices past due; amount only with the Finans paneli
};

const tlShort = (v: number) => (v >= 1000 ? `${Math.round(v / 1000)} bin TL` : `${Math.round(v)} TL`);
const num = (v: number) => new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 0 }).format(v);

// The green ticks and yellow warnings under a card. Each one says what was looked at, so a tick means something.
export function runChecks(i: CheckInput): DeckCheck[] {
  const checks: DeckCheck[] = [];
  if (i.price !== undefined && i.price !== null) {
    const { unitPrice, unitCost, missing } = i.price;
    if (unitPrice === null || unitCost === null) checks.push({ label: "Fiyat ya da maliyet girilmemiş", ok: false, note: "Fiyat çalışmasını tamamla" });
    else if (unitPrice < unitCost) checks.push({ label: `Fiyat maliyetin altında: ${num(unitPrice)} TL, maliyet ${num(unitCost)} TL`, ok: false });
    else checks.push({ label: `Fiyat maliyetin üstünde (${num(unitPrice)} TL, maliyet ${num(unitCost)} TL${missing ? `, ${missing} malzemenin fiyatı yok` : ""})`, ok: missing === 0 });
  }
  checks.push(i.restricted ? { label: i.restricted, ok: false } : { label: "Rakip ya da kısıtlı firma değil", ok: true });
  if (i.lastContactDays !== null && i.lastContactDays < recontactDays) checks.push({ label: `${i.lastContactDays === 0 ? "Bugün" : `${i.lastContactDays} gün önce`} yazılmış ya da aranmış`, ok: false });
  else checks.push({ label: `Son ${recontactDays} günde yazılmadı`, ok: true });
  if (i.stock) {
    const { productCode, needed, available } = i.stock;
    if (needed === null) checks.push({ label: `${productCode}: ${num(available)} stokta, istenen adet metinde yok`, ok: true });
    else if (available >= needed) checks.push({ label: `Stok yetiyor (${productCode}: ${num(available)}/${num(needed)})`, ok: true });
    else checks.push({ label: `Stok yetmiyor: ${productCode} ${num(available)}/${num(needed)}, metne yazdım`, ok: false });
  }
  if (i.overdue !== undefined && i.overdue !== null) {
    if (i.overdue.count === 0) checks.push({ label: "Vadesi geçmiş alacak yok", ok: true });
    else checks.push({ label: `Vadesi geçmiş ${i.overdue.amount !== null ? `${tlShort(i.overdue.amount)} ` : ""}alacak var (${i.overdue.count} fatura), metne eklemedim`, ok: false });
  }
  return checks;
}

// "{{FIRMA}}" and "{{KISI}}" stand for the firm and the person until the text is filled, so a model that rewrites
// a template never sees a name.
export type DraftFacts = {
  product?: string | null;
  quantity?: number | null;
  unit?: string;
  dateText?: string; // "18 Aralık"
  amountText?: string | null; // "18 bin TL"
  days?: number; // days since the teklif / the request / the last order
  avgDays?: number;
  orders?: number;
  stockShort?: { available: number; needed: number } | null;
  excerpt?: string | null; // what the request said, shortened
  channel?: string | null;
  sector?: string | null;
};

const qty = (f: DraftFacts) => (f.quantity ? `${num(f.quantity)} ${f.unit ?? "adet"} ` : "");
const closing = "\n\nİyi çalışmalar,\nArtek Elektronik";

// Türkçe templates per kind. E-mail kinds return a subject and a body; call kinds return a short konuşma notu as the body.
export function draftText(kind: DeckKind, owner: DeckOwner, f: DraftFacts): { subject: string; body: string } {
  const product = f.product ?? "ürün";
  if (owner === "telefon") {
    const notes: Record<DeckKind, string[]> = {
      talep: [`${f.channel ?? "Telefon"} ile gelen talep: ${f.excerpt ?? product}.`, "Adet, teslim tarihi ve teknik ayrıntıyı netleştir.", "Teklifi bugün gönderebileceğimizi söyle."],
      teklif: [`${f.dateText ?? ""} gönderilen ${qty(f)}${product} teklifini sor.`, "Fiyat mı, teslim mi, başka bir şey mi bekletiyor?", "Onay verirse teslim tarihini yaz."],
      tekrar_alim: [`Genelde ${f.avgDays ?? "?"} günde bir ${product} alıyorlar; son alımdan ${f.days ?? "?"} gün geçti.`, "Yeni sipariş planı var mı, adet aynı mı?", "Stok durumunu ve fiyatı söyle."],
      geri_kazan: [`${f.orders ?? "?"} kez bizden aldılar, ${f.days ?? "?"} gündür yok.`, "Neden ara verdiklerini sor: fiyat, teslim, kalite, proje bitti mi?", "Yeni bir ihtiyaç varsa aynı gün teklif söz ver."],
      sessiz: [`${f.dateText ?? ""} siteden yazıp teklif aldılar, ${f.days ?? "?"} gündür ses yok.`, "Teklif işe yaradı mı, karar verildi mi?", "Eksik bilgi varsa hemen tamamla."],
      aday: [`Aday firma${f.sector ? ` (${f.sector})` : ""}; daha önce ulaşılmış.`, "Kimin satın aldığını ve hangi ürünleri kullandıklarını öğren.", "Numune ya da kısa bir teklif öner."],
    };
    return { subject: `${deckKindTitles[kind]}: {{FIRMA}}`, body: notes[kind].map((n) => `• ${n}`).join("\n") };
  }
  const hello = "Merhaba {{KISI}},\n\n";
  switch (kind) {
    case "talep":
      return {
        subject: `${product} talebiniz hakkında`,
        body: `${hello}${f.excerpt ? `"${f.excerpt}" talebiniz için teşekkürler. ` : "Talebiniz için teşekkürler. "}${
          f.stockShort ? `${num(f.stockShort.available)} adedi stoğumuzda hazır; kalan ${num(f.stockShort.needed - f.stockShort.available)} adedi kısa sürede tamamlayabiliriz. ` : ""
        }Fiyat ve teslim süresini bugün iletmek istiyoruz; adet ve teslim tarihinizi paylaşırsanız teklifi hemen hazırlarız.${closing}`,
      };
    case "teklif":
      return {
        subject: `${qty(f)}${product} teklifiniz`,
        body: `${hello}${f.dateText ? `${f.dateText}'ta ` : ""}ilettiğimiz ${qty(f)}${product} teklifimiz${f.amountText ? ` (${f.amountText})` : ""} hâlâ geçerli. Üretim planını bu hafta kapatıyoruz; onay verirseniz teslim tarihini hemen netleştiririz. Adet ya da teknik ayrıntıda değişiklik isterseniz güncelleriz.${closing}`,
      };
    case "tekrar_alim":
      return {
        subject: `${product} için yeni sipariş`,
        body: `${hello}Son ${product} alımınızın üzerinden ${f.days ?? ""} gün geçti; genelde ${f.avgDays ?? ""} günde bir sipariş veriyorsunuz. ${
          f.quantity ? `${num(f.quantity)} ${f.unit ?? "adet"} için ` : ""
        }stoğumuz hazır. İsterseniz aynı koşullarla hemen gönderelim ya da fiyatı güncelleyelim.${closing}`,
      };
    case "geri_kazan":
      return {
        subject: "Uzun zamandır görüşemedik",
        body: `${hello}${f.orders ? `Daha önce ${f.orders} kez birlikte çalıştık; ` : ""}son siparişinizin üzerinden ${f.days ?? ""} gün geçti. Yeni bir proje ya da ihtiyacınız varsa aynı gün teklif hazırlamaktan memnuniyet duyarız.${
          f.product ? ` ${f.product} için stok ve fiyat bilgisini de paylaşabiliriz.` : ""
        }${closing}`,
      };
    case "sessiz":
      return {
        subject: `${product} teklifimiz hakkında`,
        body: `${hello}${f.dateText ? `${f.dateText}'ta ` : ""}sitemizden yazdığınız ${product} talebine teklif iletmiştik. Karar verdiyseniz ya da eksik kalan bir bilgi varsa bir satırla yazmanız yeterli; teslim planını hemen yaparız.${closing}`,
      };
    case "aday":
      return {
        subject: "Artek Elektronik: ferrit nüve, toroid ve özel trafo",
        body: `${hello}İstanbul Karaköy'den Artek Elektronik olarak ferrit nüve, toroid, EMI filtre ve müşteriye özel bakır sargılı trafo ve bobin sağlıyoruz.${
          f.sector ? ` ${f.sector} alanındaki firmalarla çalışıyoruz.` : ""
        } Kullandığınız nüve ya da trafo tipini yazarsanız iki iş günü içinde numune ve teklifle dönüş yaparız.${closing}`,
      };
  }
}

// Puts the firm and the person into a template; without a person's name the greeting is the firm.
export function fillDraft(text: string, names: { firm: string; person?: string | null }) {
  return text.replaceAll("{{FIRMA}}", names.firm).replaceAll("{{KISI}}", names.person?.trim() || names.firm);
}

// "ETD49 500 adet lazım" → 500. The first number followed by adet/ad./pcs.
export function requestedQuantity(message: string): number | null {
  const m = message.match(/(\d{1,3}(?:[.\s]\d{3})*|\d+)\s*(?:adet|ad\.|pcs|pieces|parça)/i);
  if (!m) return null;
  const n = Number(m[1].replace(/[.\s]/g, ""));
  return Number.isFinite(n) && n > 0 ? n : null;
}

// Gönder opens the text in the person's mail app; nothing is sent from here.
export function mailtoHref(to: string | null, subject: string, body: string) {
  return `mailto:${to ?? ""}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export const isEmail = (contact: string | null | undefined) => Boolean(contact && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.trim()));

export const isWorkingDay = (day: string) => {
  const dow = new Date(`${day}T12:00:00Z`).getUTCDay();
  return dow !== 0 && dow !== 6;
};

// "Deste N iş günüdür her gün bitti": working days back from today whose cards were all closed. A day with no cards
// neither breaks nor lengthens the run; today counts once its last card is closed.
export function streak(days: { day: string; total: number; open: number }[], today: string): { days: number; todayDone: boolean } {
  const byDay = new Map(days.map((d) => [d.day, d]));
  const t = byDay.get(today);
  const todayDone = Boolean(t && t.total > 0 && t.open === 0);
  let count = todayDone ? 1 : 0;
  let day = today;
  for (let back = 0; back < 60; back++) {
    day = new Date(Date.parse(`${day}T12:00:00Z`) - 86_400_000).toISOString().slice(0, 10);
    if (!isWorkingDay(day)) continue;
    const d = byDay.get(day);
    if (!d || d.total === 0) continue;
    if (d.open > 0) break;
    count++;
  }
  return { days: count, todayDone };
}

export type WeekStats = {
  requests: number;
  requestsSameDay: number;
  quotes: number;
  quotesSameDay: number;
  calls: number;
  callOrders: number;
  emails: number;
};

// "3'ü", "2'si", "10'u": the possessive suffix a number takes when read aloud.
export function ofThem(n: number) {
  if (n === 0) return "0'ı";
  const last = n % 10;
  if (last !== 0) return `${n}'${["", "i", "si", "ü", "ü", "i", "sı", "si", "i", "u"][last]}`;
  const tens = n % 100;
  if (tens !== 0) return `${n}'${({ 10: "u", 20: "si", 30: "u", 40: "ı", 50: "si", 60: "ı", 70: "i", 80: "i", 90: "ı" } as Record<number, string>)[tens]}`;
  return `${n}'${n % 1000 === 0 ? "i" : "ü"}`;
}

const pctText = (part: number, whole: number) => (whole ? `%${Math.round((part / whole) * 100)}` : "—");
const trend = (label: string, a: number, b: number) => (a === b ? `${label} aynı (${a})` : `${label} ${b} → ${a}`);

// The week in sentences, for the card on Satış and the Monday e-mail. `week` is the week just ended, `previous` the one before.
export function weeklySentences(week: WeekStats, previous: WeekStats): string[] {
  const s: string[] = [];
  s.push(week.requests === 0 ? "Geçen hafta yeni talep gelmedi." : `Geçen hafta ${week.requests} talep geldi; ${ofThem(week.requestsSameDay)} aynı gün cevaplandı (${pctText(week.requestsSameDay, week.requests)}).`);
  s.push(week.quotes === 0 ? "Yeni teklif istenmedi." : `${week.quotes} teklif istendi; ${ofThem(week.quotesSameDay)} aynı gün gitti (${pctText(week.quotesSameDay, week.quotes)}).`);
  s.push(week.calls === 0 ? "Kimse aranmadı." : `${week.calls} müşteri arandı; ${ofThem(week.callOrders)} sipariş verdi.`);
  if (week.emails) s.push(`${week.emails} e-posta desteden gönderildi.`);
  s.push(`Önceki haftaya göre: ${trend("talep", week.requests, previous.requests)}, ${trend("teklif", week.quotes, previous.quotes)}, ${trend("arama", week.calls, previous.calls)}.`);
  if (week.requests > week.requestsSameDay) s.push(`Öneri: ${week.requests - week.requestsSameDay} talep ertesi güne kaldı; gelen talebe aynı gün tek satır da olsa cevap yaz.`);
  else if (week.quotes > week.quotesSameDay) s.push(`Öneri: ${week.quotes - week.quotesSameDay} teklif aynı gün çıkmadı; teklif isteğini aldığın gün kaba fiyatı yaz, ayrıntıyı sonra gönder.`);
  else if (week.calls < 3) s.push("Öneri: bu hafta en az üç eski müşteriyi ara; deste her sabah hazır eder.");
  else s.push("Öneri: tempo iyi; aynı kuralı koru, gelen talebe ve teklife aynı gün cevap.");
  return s;
}
