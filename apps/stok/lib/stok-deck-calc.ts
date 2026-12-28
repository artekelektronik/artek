// Stok destesi: the pure rules behind Stok · Genel bakış. No database import, so client forms and tests can load it.
// Every card comes from the stock's own numbers: how fast a product goes out, how long what is left lasts, how long
// it has been standing still. The person looks and presses one button; the rules never move stock themselves.

import type { DeckCheck, StockDeckDetails } from "../db/schema";
import { tlShort as moneyShort } from "./finance-calc";
import type { Rates } from "./exchange-rates";
import { inTl, priceState, type Currency } from "./stock-value";
export { daysBetween, isWorkingDay, ofThem, streak } from "./sales-deck-calc";

export const stockDeckKinds = ["alim", "transfer", "olu_stok", "radar", "ders"] as const;
export type StockDeckKind = (typeof stockDeckKinds)[number];
export type StockDeckStatus = "bekliyor" | "yapildi" | "sonra" | "atlandi";

export const stockDeckKindLabels: Record<StockDeckKind, string> = {
  alim: "Alım",
  transfer: "Karaköy transferi",
  olu_stok: "Ölü stok",
  radar: "Radar",
  ders: "Haftanın dersi",
};
export const stockDeckMinutes: Record<StockDeckKind, number> = { alim: 2, transfer: 1, olu_stok: 2, radar: 2, ders: 2 };

export const decisions = { liste: "Alım listesine eklendi", transfer: "Transfer gönderildi", firma_bul: "Firma aranıyor", fiyat_dusur: "Fiyat düşürüldü", hatirlat: "Hatırlatma kuruldu", okudum: "Okundu" } as const;
export type Decision = keyof typeof decisions;
export const skipReasons = { gerekmiyor: "Gerekmiyor", zaten_yapildi: "Zaten yapıldı", yanlis: "Yanlış görünüyor" } as const;
export type SkipReason = keyof typeof skipReasons;

export const rateDays = 90; // the out rate is taken over this many days: one big job doesn't set the pace
export const runoutDays = 21; // "bitecek": fewer days of stock left than this (about one supplier lead time)
export const coverWeeks = 8; // an alım covers this many weeks at the current rate
export const vitrinDays = 14; // the vitrin (Karaköy) gets a transfer when fewer days of its own sales are left
export const vitrinCoverWeeks = 4; // a transfer covers this many weeks of vitrin sales
export const deadDays = 180; // "ölü": nothing went out for this long
export const deadPriceCut = 0.15; // Fiyatı düşür proposes the C price lower by this share
export const deckLimit = 6; // cards a day, at most
export const alimLimit = 2; // alım cards a day, at most
export const redealDays = 14; // a product decided on is not dealt again within this
export const resultWithinDays = 30; // a receipt or an exit this soon after a card counts as the card's result
export const radarAgainDays = 30; // a product is not researched again within this unless a reminder says so
export const radarRemindDays = 42; // "look again" default

const rank: Record<StockDeckKind, number> = { alim: 0, transfer: 1, olu_stok: 2, radar: 3, ders: 4 };

// Fixed order: what runs out first, then the vitrin, then what stands still, then the radar, then the lesson.
export function orderStockDeck<T extends { kind: StockDeckKind; forDay: string; createdAt: Date }>(cards: T[]): T[] {
  return [...cards].sort((a, b) => rank[a.kind] - rank[b.kind] || a.forDay.localeCompare(b.forDay) || a.createdAt.getTime() - b.createdAt.getTime());
}

export const num = (v: number) => new Intl.NumberFormat("tr-TR", { maximumFractionDigits: v % 1 ? 1 : 0 }).format(v);
// A stored price ("18.000000", "15.3") as people write it: 18 or 15,30, never 18,000.
export const priceText = (v: string) => new Intl.NumberFormat("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 4 }).format(Number(v));
export const dayText = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("tr-TR", { day: "numeric", month: "long" });

// Units a day over the window; nothing out means 0.
export const dailyRate = (outQuantity: number, days = rateDays) => (days > 0 ? outQuantity / days : 0);

// How many days the stock lasts at that pace; null when nothing goes out, because "forever" is not a number.
export function daysLeft(total: number, rate: number): number | null {
  if (rate <= 0) return null;
  return Math.floor(total / rate);
}

// Units that cover `weeks` at the pace, rounded up to a tidy number: tens for adet-like units, one decimal for weight.
export function suggestedQuantity(rate: number, unit: string, weeks = coverWeeks) {
  const raw = rate * weeks * 7;
  if (unit === "kg" || unit === "metre") return Math.ceil(raw * 10) / 10;
  if (raw <= 10) return Math.max(1, Math.ceil(raw));
  return Math.ceil(raw / 10) * 10;
}

export type ProductRow = {
  id: string;
  code: string;
  name: string;
  unit: string;
  isTradeGoods: boolean;
  total: number; // every Lokasyon plus what is on the way
  inTransit: number;
  out90: number; // units out as sales or production in the last 90 days, every Lokasyon
  minLevel: number | null;
  supplier: string | null;
  lastPurchase: { on: string; quantity: number } | null;
  openCount: boolean; // a draft count at some Lokasyon: the number may change
};

export type RunoutCandidate = { product: ProductRow; rate: number; daysLeft: number | null; suggested: number; belowMin: boolean };

// (a) Alım: products that run out within `runoutDays` at their own pace, or sit below their Kritik seviye. Soonest first.
export function runoutCandidates(rows: ProductRow[]): RunoutCandidate[] {
  return rows
    .map((product) => {
      const rate = dailyRate(product.out90);
      const left = daysLeft(product.total, rate);
      const belowMin = product.minLevel !== null && product.total < product.minLevel;
      return { product, rate, daysLeft: left, belowMin, suggested: 0 };
    })
    .filter((c) => (c.daysLeft !== null && c.daysLeft < runoutDays) || c.belowMin)
    .map((c) => {
      const byRate = c.rate > 0 ? suggestedQuantity(c.rate, c.product.unit) : 0;
      // Below the Kritik seviye with no pace: enough to get back above it, at least.
      const toMin = c.product.minLevel !== null ? Math.max(0, Math.ceil(c.product.minLevel - c.product.total)) : 0;
      return { ...c, suggested: Math.max(byRate, toMin, c.product.unit === "kg" ? 0.1 : 1) };
    })
    .sort((a, b) => (a.daysLeft ?? 9999) - (b.daysLeft ?? 9999) || b.product.out90 - a.product.out90);
}

export type VitrinRow = {
  product: Pick<ProductRow, "id" | "code" | "name" | "unit" | "isTradeGoods">;
  vitrinStock: number;
  vitrinOut90: number; // sales from the vitrin in 90 days
  depoAvailable: number; // physical minus reserved at the depo
  depoOut90: number; // what the depo itself uses (production) in 90 days
};
export type TransferCandidate = { row: VitrinRow; rate: number; daysLeft: number | null; suggested: number };

// (b) Karaköy transfer: a trade good that sells from the vitrin and has fewer than `vitrinDays` of sales left there,
// while the depo can spare it without starving its own use. Soonest first.
export function transferCandidates(rows: VitrinRow[]): TransferCandidate[] {
  return rows
    .filter((r) => r.product.isTradeGoods && r.vitrinOut90 > 0)
    .map((row) => {
      const rate = dailyRate(row.vitrinOut90);
      const left = daysLeft(row.vitrinStock, rate);
      const depoNeed = dailyRate(row.depoOut90) * runoutDays;
      const spare = Math.max(0, row.depoAvailable - depoNeed);
      const wanted = suggestedQuantity(rate, row.product.unit, vitrinCoverWeeks);
      const suggested = Math.min(wanted, row.product.unit === "kg" || row.product.unit === "metre" ? Math.floor(spare * 10) / 10 : Math.floor(spare));
      return { row, rate, daysLeft: left, suggested };
    })
    .filter((c) => c.daysLeft !== null && c.daysLeft < vitrinDays && c.suggested > 0)
    .sort((a, b) => a.daysLeft! - b.daysLeft!);
}

export type DeadRow = {
  product: Pick<ProductRow, "id" | "code" | "name" | "unit" | "isTradeGoods">;
  total: number;
  lastOutOn: string | null; // the last sale or production use, any time
  firstOn: string | null; // the first stock record, when nothing ever went out
  valueTl: number | null; // at the purchase price, with the Finans paneli; null without a price
};
export type DeadCandidate = { row: DeadRow; idleDays: number };

// (c) Ölü stok: in stock, nothing out for `deadDays`. The most stock (by value when known) first.
export function deadCandidates(rows: DeadRow[], today: string): DeadCandidate[] {
  return rows
    .filter((r) => r.total > 0)
    .flatMap((row) => {
      const since = row.lastOutOn ?? row.firstOn;
      if (!since) return [];
      const idleDays = daysSince(since, today);
      return idleDays >= deadDays ? [{ row, idleDays }] : [];
    })
    .sort((a, b) => (b.row.valueTl ?? 0) - (a.row.valueTl ?? 0) || b.row.total - a.row.total);
}

export const daysSince = (from: string, today: string) => Math.max(0, Math.round((Date.parse(`${today}T12:00:00Z`) - Date.parse(`${from}T12:00:00Z`)) / 86_400_000));

// A lower C price for a product that stands still: the share off, to two decimals, never below a tenth of itself.
export function lowerPrice(current: string | null): string | null {
  if (!current) return null;
  const v = Number(current);
  if (!Number.isFinite(v) || v <= 0) return null;
  return (Math.round(v * (1 - deadPriceCut) * 100) / 100).toFixed(2);
}

// ---- Sentences ----

export type CardText = { title: string; why: string; lesson: string; checks: DeckCheck[]; details: StockDeckDetails };

const tick = (label: string): DeckCheck => ({ label, ok: true });
const warn = (label: string): DeckCheck => ({ label, ok: false });
export const supplierWarning = "Üründe tedarikçi yazılı değil; listeye tedarikçisiz girer";

// ---- The "⋯" menu on a card ----

export const cardMenuItems = ["duzenle", "hareketler", "kimler", "urun", "firma_bul"] as const;
export type CardMenuItem = (typeof cardMenuItems)[number];
export const cardMenuLabels: Record<CardMenuItem, string> = { duzenle: "Ürünü düzenle", hareketler: "Son hareketler", kimler: "Kimler kullandı", urun: "Ürün kartı", firma_bul: "Uygun firmaları bul" };

// What a card's "⋯" offers: the product's own pages and the sheet that fixes what the card says is missing. Five at most,
// only what means something for that kind; a card without a product (the lesson, a general radar finding) has no menu.
export function cardMenuFor(kind: StockDeckKind, hasProduct: boolean, abilities: { canManageProducts: boolean; canFindFirms: boolean }): CardMenuItem[] {
  if (!hasProduct) return [];
  const edit: CardMenuItem[] = abilities.canManageProducts ? ["duzenle"] : [];
  switch (kind) {
    case "alim":
      return [...edit, "hareketler", "kimler", "urun"];
    case "transfer":
      return ["hareketler", "kimler", "urun"];
    case "olu_stok":
      return [...(abilities.canFindFirms ? (["firma_bul"] as CardMenuItem[]) : []), ...edit, "hareketler", "kimler", "urun"];
    case "radar":
      return ["hareketler", "urun"];
    case "ders":
      return [];
  }
}

// After Ürünü düzenle: the card's rows read the product again, and the supplier check turns green when one was typed.
export function withProductInfo(card: { kind: StockDeckKind; details: StockDeckDetails; checks: DeckCheck[] }, product: { supplier: string | null; minLevel: number | null }) {
  const details: StockDeckDetails = { ...card.details, supplier: product.supplier, minLevel: product.minLevel };
  const checks = card.checks.filter((k) => k.label !== supplierWarning);
  if (card.kind === "alim" && !product.supplier) checks.push(warn(supplierWarning));
  return { details, checks };
}

export function alimText(c: RunoutCandidate, extra: { vitrinStock: number; depoStock: number; priceAgeDays: number | null; dealtRecently: boolean }): CardText {
  const p = c.product;
  const unit = p.unit;
  const left = c.daysLeft;
  const title = left !== null && left < runoutDays ? `${p.name} ${left === 0 ? "bugün bitiyor" : `${left} güne biter`}, alım listesi hazır` : `${p.name} kritik seviyenin altında, alım listesi hazır`;
  const why =
    c.rate > 0
      ? `Son ${rateDays} günde günde ortalama ${num(c.rate)} ${unit} çıktı. Elde ${num(p.total)} ${unit}${p.inTransit ? ` (${num(p.inTransit)} yolda)` : ""}, bu hızla ${left === null ? "bitmiyor" : left === 0 ? "bugün biter" : `${left} gün yeter`}.${
          p.lastPurchase ? ` Son alım ${dayText(p.lastPurchase.on)}, ${num(p.lastPurchase.quantity)} ${unit}.` : " Daha önce mal kabul kaydı yok."
        }${c.belowMin ? ` Kritik seviye ${num(p.minLevel!)} ${unit}, şu an altında.` : ""}`
      : `Son ${rateDays} günde çıkış yok ama elde ${num(p.total)} ${unit}, kritik seviye ${num(p.minLevel!)} ${unit}: sınırın altında. Sınırı sen koyduğun için kart düştü; artık gerekmiyorsa ürün sayfasından kaldır.`;
  const checks: DeckCheck[] = [];
  checks.push(extra.vitrinStock > 0 && extra.depoStock === 0 ? warn(`Karaköy'de ${num(extra.vitrinStock)} ${unit} var, Çekmeköy'de 0; önce transfer düşün`) : tick(`Karaköy'de ${num(extra.vitrinStock)}, Çekmeköy'de ${num(extra.depoStock)} ${unit}; transfer çözüm değil`));
  checks.push(p.inTransit > 0 ? warn(`${num(p.inTransit)} ${unit} yolda, hesaba katıldı`) : tick("Yolda transfer yok"));
  checks.push(p.openCount ? warn("Açık sayım var, sayı değişebilir") : tick("Açık sayım yok, sayı güvenilir"));
  checks.push(extra.dealtRecently ? warn(`Bu ürün için son ${redealDays} günde kart çıkmıştı`) : tick(`Bu ürün için son ${redealDays} günde kart çıkmadı`));
  if (extra.priceAgeDays !== null && extra.priceAgeDays > 120) checks.push(warn(`Alış fiyatı ${Math.round(extra.priceAgeDays / 30)} aydır güncellenmedi`));
  if (!p.supplier) checks.push(warn(supplierWarning));
  return {
    title,
    why,
    lesson: `Hızı son ${rateDays} günden alıyorum; tek bir büyük iş aylık ortalamayı yanıltır. "Kaç gün yeter" = eldeki ÷ günlük hız; ${runoutDays} günün altı bir tedarik süresine denk geldiği için kart düşer. Önerilen adet ${coverWeeks} haftayı karşılar.`,
    checks,
    details: { unit, total: p.total, dailyRate: round1(c.rate), daysLeft: left, suggested: c.suggested, supplier: p.supplier, minLevel: p.minLevel, lastPurchase: p.lastPurchase },
  };
}

export function transferText(c: TransferCandidate, places: { fromLokasyonId: string; fromName: string; toLokasyonId: string; toName: string }, extra: { onTheWay: number }): CardText {
  const p = c.row.product;
  const unit = p.unit;
  const weekly = c.rate * 7;
  return {
    title: `${p.name}: ${places.toName.split(" ")[0]}'de ${c.daysLeft === 0 ? "bitti" : `${c.daysLeft} günlük kaldı`}, ${num(c.suggested)} ${unit} transfer hazır`,
    why: `${places.toName}'da ${num(c.row.vitrinStock)} ${unit} kaldı; oradan haftada ${num(weekly)} ${unit} satılıyor. ${places.fromName}'de ${num(c.row.depoAvailable)} ${unit} var. ${num(c.suggested)} ${unit} gönderirsen ${vitrinCoverWeeks} hafta yeter.`,
    lesson: `Vitrin ${vitrinDays} günlük satışın altına inince kart düşer; depodan kendi ${runoutDays} günlük ihtiyacı düşüldükten sonra kalan gönderilir. Onayla deyince sevk belgesi oluşur ve ürün yola çıkar; Karaköy teslim alınca stoğa girer.`,
    checks: [
      extra.onTheWay > 0 ? warn(`${num(extra.onTheWay)} ${unit} zaten yolda; teslim alınınca yeter mi bak`) : tick("Yolda başka transfer yok"),
      tick(`${places.fromName} kendi ${runoutDays} günlük ihtiyacını tutuyor`),
    ],
    details: { unit, dailyRate: round1(c.rate), daysLeft: c.daysLeft, suggested: c.suggested, vitrinStock: c.row.vitrinStock, depoAvailable: c.row.depoAvailable, fromLokasyonId: places.fromLokasyonId, toLokasyonId: places.toLokasyonId, fromName: places.fromName, toName: places.toName },
  };
}

export function deadText(c: DeadCandidate, price: { currentPriceC: string | null; saleCurrency: string }, extra: { opportunities: boolean }): CardText {
  const p = c.row.product;
  const unit = p.unit;
  const suggested = lowerPrice(price.currentPriceC);
  const months = Math.round(c.idleDays / 30);
  return {
    title: `${p.name} ${c.idleDays} gündür çıkmadı, ${num(c.row.total)} ${unit} bekliyor`,
    why: `${c.row.lastOutOn ? `Son çıkış ${dayText(c.row.lastOutOn)}` : "Hiç çıkış olmamış"}; yaklaşık ${months} aydır ${num(c.row.total)} ${unit} duruyor. Duran stok nakit ve raf tutar; ya alıcı bulunur ya fiyat düşer.`,
    lesson: `${deadDays} gün hiç çıkış yoksa "ölü" diyorum; sattığımız bir şeyi 6 ayda bir kez bile satmamak sinyaldir. Firma bul: Ürün fırsatları bu ürüne uyan firmaları ve teklif taslağını çıkarır. Fiyatı düşür: C fiyatını %${Math.round(deadPriceCut * 100)} indirir, sen onaylamadan değişmez.`,
    checks: [
      extra.opportunities ? tick("Ürün fırsatları açık; firma bulunabilir") : warn("Ürün fırsatları kapalı; yalnızca fiyat düşürülebilir"),
      price.currentPriceC ? tick(`C fiyatı ${priceText(price.currentPriceC)} ${price.saleCurrency === "TRY" ? "TL" : price.saleCurrency}; öneri ${priceText(suggested!)}`) : warn("Satış fiyatı girilmemiş; önce Ürünler'den fiyat gir"),
    ],
    details: { unit, total: c.row.total, idleDays: c.idleDays, lastOutOn: c.row.lastOutOn, valueTl: c.row.valueTl, currentPriceC: price.currentPriceC, suggestedPriceC: suggested, saleCurrency: price.saleCurrency },
  };
}

const tlShort = (v: number) => (v >= 1000 ? `${Math.round(v / 1000)} bin TL` : `${Math.round(v)} TL`);
const round1 = (v: number) => Math.round(v * 10) / 10;

// ---- Radar ----

export const radarTopics = ["fiyat", "rakip_stok", "haber", "taktik"] as const;
export type RadarTopic = (typeof radarTopics)[number];
export const radarTopicLabels: Record<RadarTopic, string> = { fiyat: "Dağıtıcı fiyatı", rakip_stok: "Rakip stoğu", haber: "Sektör haberi", taktik: "İyi firma taktiği" };
export const confidenceLabels = { yuksek: "yüksek", orta: "orta", dusuk: "düşük" } as const;

// Which topic a day gets: they take turns by the day of the year, so a week sees each at least once.
export function radarTopicFor(today: string): RadarTopic {
  const start = Date.parse(`${today.slice(0, 4)}-01-01T12:00:00Z`);
  const n = Math.round((Date.parse(`${today}T12:00:00Z`) - start) / 86_400_000);
  return radarTopics[n % radarTopics.length];
}

export type RadarFinding = { title: string; finding: string; meaning: string; suggestion: string; confidence: keyof typeof confidenceLabels; sources: { title: string; url: string }[]; remindOn: string | null; nothingNew: boolean };

export function radarText(topic: RadarTopic, productName: string | null, f: RadarFinding): CardText {
  return {
    title: f.title,
    why: f.finding,
    lesson: `Radar her gün tek konuya bakar (${radarTopicLabels[topic].toLocaleLowerCase("tr")}); bulgu, bizim stok ve alış rakamlarıyla birlikte okunur. Kaynak yoksa kart düşmez; güven derecesi "${confidenceLabels[f.confidence]}" bulgunun kaç kaynağa dayandığını söyler.`,
    checks: [
      f.sources.length ? tick(`${f.sources.length} kaynak okundu`) : warn("Kaynak yok"),
      tick(productName ? `Yalnızca ürün kodu arandı (${productName}); firma ve kişi adı dışarı çıkmadı` : "Firma ve kişi adı dışarı çıkmadı"),
    ],
    details: { topic, finding: f.finding, meaning: f.meaning, suggestion: f.suggestion, confidence: f.confidence, sources: f.sources, remindOn: f.remindOn },
  };
}

// ---- Haftanın dersi ----

export type LessonData = {
  products: number; // stocked products
  tradeTurnover: number | null; // yearly turns of trade goods: out over 90 days × 4 ÷ stock now
  materialTurnover: number | null;
  dead: { count: number; units: number; valueTl: number | null };
  noMinLevel: number;
  belowMin: number;
  runout: number; // products with fewer than runoutDays left
  topMovers: { name: string; share: number }[]; // share of 90-day exits, best first
};

export const lessonKeys = ["devir", "olu", "emniyet", "abc"] as const;
export type LessonKey = (typeof lessonKeys)[number];

// One lesson a week, each told with our own numbers and ending in one thing to do. They take turns by ISO week.
export function lessonFor(weekMonday: string, d: LessonData): { key: LessonKey; title: string; text: string; suggestion: string } {
  const week = Math.floor((Date.parse(`${weekMonday}T12:00:00Z`) - Date.parse("2026-01-05T12:00:00Z")) / (7 * 86_400_000));
  const key = lessonKeys[((week % lessonKeys.length) + lessonKeys.length) % lessonKeys.length];
  const turn = (v: number | null) => (v === null ? "hesaplanamadı (çıkış yok)" : `${num(Math.round(v * 10) / 10)} kez`);
  switch (key) {
    case "devir":
      return {
        key,
        title: "Devir hızı: stok yılda kaç kez dönüyor",
        text: `Devir hızı, bir yılda satılan ya da kullanılan miktarın eldeki stoğa oranı. Bizde ticari mal ${turn(d.tradeTurnover)}, malzeme ${turn(d.materialTurnover)} dönüyor (son 90 günün 4 katı ÷ bugünkü stok). İyi elektronik dağıtıcıları ticari malda yılda 4-6 kez döndürür; 2'nin altı paranın rafta beklediğini söyler.`,
        suggestion: d.dead.count ? `Devri sıfır olan ${d.dead.count} ürünü (${num(d.dead.units)} birim) bu ay eritmeyi hedefle; ölü stok kartları sırayla gelecek.` : "Devri düşük kategoriyi seç ve bu ay alımını yarıya indir.",
      };
    case "olu":
      return {
        key,
        title: "Ölü stok: 6 aydır hiç çıkmayanlar",
        text: `Stokta olup ${deadDays} gündür hiç satılmayan ya da üretimde kullanılmayan ürün "ölü" sayılır. Bizde şu an ${d.dead.count} ürün, ${num(d.dead.units)} birim${d.dead.valueTl !== null ? `, alış değeriyle ${tlShort(d.dead.valueTl)}` : ""}. Bu para rafta duruyor; ne faiz getiriyor ne müşteri.`,
        suggestion: d.dead.count ? "Bu hafta ölü stok kartlarında 'Firma bul'u seç; fiyat indirimi ikinci adım olsun." : "Ölü stok yok; aynı disiplini koru, 90 günde çıkmayan ürüne alım yapma.",
      };
    case "emniyet":
      return {
        key,
        title: "Emniyet stoğu ve kritik seviye",
        text: `Emniyet stoğu, tedarik süresi boyunca çıkışı karşılayacak miktar: günlük hız × tedarik günü. Kritik seviye bunu bir sayıya bağlar; altına inince uyarı gelir. Bizde ${d.belowMin} ürün sınırın altında, ${d.noMinLevel} üründe sınır hiç girilmemiş, ${d.runout} ürün ${runoutDays} günden kısa sürede bitiyor.`,
        suggestion: d.noMinLevel ? `En çok çıkan ${d.topMovers[0]?.name ?? "ürünler"} gibi ürünlerde kritik seviyeyi "günlük hız × 21" olarak gir; deste geri kalanını hatırlatır.` : "Sınırlar tam; her çeyrek hıza göre yeniden bak.",
      };
    case "abc":
      return {
        key,
        title: "ABC: çıkışın çoğu birkaç üründen",
        text: `ABC analizi ürünleri hareketine göre ayırır: A ürünleri çıkışın büyük kısmını yapar, C ürünleri nadiren kıpırdar. Bizde son 90 günde ${d.topMovers
          .slice(0, 3)
          .map((m) => `${m.name} %${Math.round(m.share * 100)}`)
          .join(", ")} ile çıkışın başını çekiyor; ${d.products} üründen çoğu C.`,
        suggestion: "A ürünlerinde stoksuz kalma; C ürünlerinde alımı sipariş üzerine yap. Deste alım kartlarını zaten A'dan başlatıyor.",
      };
  }
}

// ---- Haftanın özeti ----

export type StockWeekStats = {
  alimClosed: number; // alım cards put on the list
  prevented: number; // receipts that followed an alım card
  transfers: number;
  deadClosed: number; // ölü stok cards acted on
  deadMelted: number; // units that left after a dead-stock card
  radar: number;
  radarDeferred: number; // "hatırlat" decisions
  skipped: number;
  deadNow: number;
  runoutNow: number;
};

export function weeklyStockSentences(week: StockWeekStats, previous: StockWeekStats, top: { name: string; daysLeft: number | null } | null): string[] {
  const s: string[] = [];
  s.push(week.alimClosed === 0 ? "Geçen hafta alım listesine ürün eklenmedi." : `Geçen hafta ${week.alimClosed} alım kartı listeye girdi; ${week.prevented ? `${week.prevented} üründe mal kabul geldi, stoksuzluk önlendi` : "mal kabul henüz gelmedi"}.`);
  s.push(week.transfers ? `Karaköy'e ${week.transfers} transfer desteden gitti.` : "Karaköy'e desteden transfer gerekmedi.");
  s.push(
    week.deadNow === previous.deadNow
      ? `Ölü stok ${week.deadNow} üründe sabit${week.deadMelted ? `; ${num(week.deadMelted)} birim çıktı` : ""}.`
      : `Ölü stok ${previous.deadNow} üründen ${week.deadNow}'e ${week.deadNow < previous.deadNow ? "indi" : "çıktı"}${week.deadMelted ? `; ${num(week.deadMelted)} birim eridi` : ""}.`,
  );
  if (week.radar) s.push(`Radar ${week.radar} bulgu getirdi${week.radarDeferred ? `; ${week.radarDeferred} alım kararı ertelendi` : ""}.`);
  if (week.skipped) s.push(`${week.skipped} kart atlandı; sebepleri kartlarda.`);
  if (top && top.daysLeft !== null && top.daysLeft < runoutDays) s.push(`Öneri: ${top.name} ${top.daysLeft === 0 ? "bugün bitiyor" : `${top.daysLeft} güne bitiyor`}; alımını bugün onayla.`);
  else if (week.deadNow > 0) s.push(`Öneri: ${week.deadNow} ölü stok ürününden birine bu hafta alıcı bul; kart hazır.`);
  else s.push("Öneri: tempo iyi; desteyi her sabah bitir, stoksuz gün olmasın.");
  return s;
}

// ---- Rakamlar: three cards under the deck ----

export type NumberRow = { total: number; price?: { purchasePrice: string | null; purchaseCurrency: Currency; salePrice: string | null; saleCurrency: Currency } };
export type StockNumbers = {
  products: number; // active products
  stocked: number; // with stock now
  missingPrice: number;
  purchaseTl: number | null; // stock at the purchase price, the products that have one
  purchaseCounted: number;
  saleTl: number | null; // the same stock at the B sale price
  index: number | null; // sale value ÷ purchase value over the products with both prices: how much over cost we sell
  indexCounted: number;
  belowCost: number; // products whose B price is under their purchase price
};

export function stockNumbers(rows: NumberRow[], rates: Pick<Rates, "USD" | "EUR"> | null, missingPrice: number): StockNumbers {
  const stocked = rows.filter((r) => r.total > 0);
  let purchase = 0;
  let sale = 0;
  let purchaseCounted = 0;
  let saleCounted = 0;
  let bothPurchase = 0;
  let bothSale = 0;
  let indexCounted = 0;
  let belowCost = 0;
  for (const r of stocked) {
    const p = inTl(String(r.total), r.price?.purchasePrice, r.price?.purchaseCurrency, rates);
    const s = inTl(String(r.total), r.price?.salePrice, r.price?.saleCurrency, rates);
    if (p !== null) {
      purchase += p;
      purchaseCounted++;
    }
    if (s !== null) {
      sale += s;
      saleCounted++;
    }
    if (p !== null && s !== null) {
      bothPurchase += p;
      bothSale += s;
      indexCounted++;
      if (s < p) belowCost++;
    }
  }
  return {
    products: rows.length,
    stocked: stocked.length,
    missingPrice,
    purchaseTl: purchaseCounted ? purchase : null,
    purchaseCounted,
    saleTl: saleCounted ? sale : null,
    index: bothPurchase > 0 ? bothSale / bothPurchase : null,
    indexCounted,
    belowCost,
  };
}

export type NumberCard = { key: "deger" | "urun" | "endeks"; label: string; value: string; note: string; href: string };

// The three cards as sentences; amounts and the index only with the Finans paneli.
export function numbersCards(n: StockNumbers, finance: boolean): NumberCard[] {
  const hidden = { value: "gizli", note: "Finans yetkisiyle görünür" };
  return [
    {
      key: "deger",
      label: "Stok değeri",
      href: "/finans/stok-degeri",
      ...(finance
        ? n.purchaseTl === null
          ? { value: "0 TL", note: "alış fiyatı girilmiş ürün yok" }
          : { value: moneyShort(n.purchaseTl), note: `alış fiyatıyla · satışla ${n.saleTl === null ? "satış fiyatı girilmemiş" : moneyShort(n.saleTl)} · ${n.purchaseCounted} / ${n.stocked} üründe fiyat` }
        : hidden),
    },
    { key: "urun", label: "Stoktaki ürün", href: "/stok-durumu", value: `${n.stocked} çeşit`, note: `${n.products} kayıtlı ürün · ${n.missingPrice ? `${n.missingPrice} ürünün fiyatı eksik` : "fiyatlar tam"}` },
    {
      key: "endeks",
      label: "Satış / alış",
      href: "/finans/stok-degeri",
      ...(finance
        ? n.index === null
          ? { value: "hesaplanamadı", note: "iki fiyatı da olan ürün yok" }
          : { value: `${num(Math.round(n.index * 10) / 10)}×`, note: `satış değeri ÷ alış değeri, ${n.indexCounted} ürün · ${n.belowCost ? `${n.belowCost} üründe satış alışın altında` : "hiçbirinde satış alışın altında değil"}` }
        : hidden),
    },
  ];
}

// ---- After the deck: what tomorrow likely brings, and what could be done now ----

export type TomorrowRow = { id: string; name: string; unit: string; total: number; out90: number; lastOutOn: string | null; firstOn: string | null };
export const soonDays = 7; // "yarın muhtemelen": crosses a threshold within this many days
export const deadSoonDays = 14;

// Products about to cross a threshold at today's pace, so nothing on the deck tomorrow comes as a surprise.
export function tomorrowSentences(rows: TomorrowRow[], today: string, extra: { openProductIds: (string | null)[]; laterCount: number }): string[] {
  const open = new Set(extra.openProductIds);
  const s: string[] = [];
  const runout = rows
    .filter((r) => !open.has(r.id) && r.total > 0)
    .map((r) => ({ r, left: daysLeft(r.total, dailyRate(r.out90)) }))
    .filter((x): x is { r: TomorrowRow; left: number } => x.left !== null && x.left >= runoutDays && x.left < runoutDays + soonDays)
    .sort((a, b) => a.left - b.left)
    .slice(0, 3);
  for (const x of runout) {
    const inDays = x.left - runoutDays + 1;
    s.push(`${x.r.name} ${inDays === 1 ? "yarın" : `${inDays} güne`} ${runoutDays} gün sınırına iner; alım kartı düşecek.`);
  }
  const dead = rows
    .filter((r) => !open.has(r.id) && r.total > 0)
    .map((r) => ({ r, idle: r.lastOutOn ?? r.firstOn ? daysSince(r.lastOutOn ?? r.firstOn!, today) : null }))
    .filter((x): x is { r: TomorrowRow; idle: number } => x.idle !== null && x.idle >= deadDays - deadSoonDays && x.idle < deadDays)
    .sort((a, b) => b.idle - a.idle)
    .slice(0, 2);
  for (const x of dead) s.push(`${x.r.name} ${deadDays - x.idle} gün sonra ölü stok sayılacak (${num(x.r.total)} ${x.r.unit} bekliyor).`);
  if (extra.laterCount) s.push(`Sonra dediğin ${extra.laterCount} kart yarın tekrar gelir.`);
  if (!s.length) s.push(`Önümüzdeki ${soonDays} günde eşiği geçecek ürün görünmüyor; stok değişirse kart gün içinde düşer.`);
  return s;
}

export type NowTask = { text: string; action: string; href: string };
export type NowRow = { id: string; name: string; out90: number; minLevel: number | null };

// Small jobs no card is dealt for, each with one link: a Kritik seviye for what moves, a price for what sold, the list waiting for an order.
export function nowTasks(rows: NowRow[], prices: Map<string, { purchasePrice: string | null; salePrice: string | null; salePriceA?: string | null; salePriceC?: string | null }>, purchaseListOpen: number) {
  const movers = [...rows].filter((r) => r.out90 > 0).sort((a, b) => b.out90 - a.out90);
  const noMin = movers.filter((r) => r.minLevel === null);
  const noPrice = movers.filter((r) => ["yok", "satis_eksik"].includes(priceState(prices.get(r.id))));
  const tasks: NowTask[] = [];
  if (purchaseListOpen) tasks.push({ text: `Alım listesinde ${purchaseListOpen} satır sipariş bekliyor.`, action: "Listeye git", href: "/stok/alim-listesi" });
  if (noMin.length) tasks.push({ text: `Son 90 günde çıkan ${noMin.length} üründe kritik seviye girilmemiş (${noMin.slice(0, 3).map((r) => r.name).join(", ")}${noMin.length > 3 ? "…" : ""}).`, action: "Sınır gir", href: "/stok-durumu?kritik=yok" });
  if (noPrice.length) tasks.push({ text: `Son 90 günde çıkan ${noPrice.length} ürünün satış fiyatı eksik; stok değeri ve kâr eksik hesaplanıyor.`, action: "Fiyat gir", href: "/urunler?fiyat=yok,satis_eksik" });
  return { tasks, noMinMovers: noMin.length, missingPriceMovers: noPrice.length };
}

// ---- "Ne yapabilirim?" on the side boxes ----

export type Explain = { what: string; why: string[]; actions: NowTask[] };

export function monthExplain(month: { alimListed: number; prevented: string[]; deadActed: number; melted: { name: string }[]; transfers: number; deferred: number }, tasks: NowTask[]): Explain {
  const why = [
    month.alimListed ? `Bu ay ${month.alimListed} alım kartı listeye girdi; ${month.prevented.length ? `${month.prevented.length} üründe mal kabul geldi (${month.prevented.join(", ")})` : "mal kabul henüz gelmedi"}.` : "Bu ay henüz alım kartı listeye girmedi; sayı bu yüzden 0.",
    month.deadActed ? `${month.deadActed} ölü stok kartına karar verildi; ${month.melted.length ? `${month.melted.length} üründe çıkış oldu` : "henüz çıkış olmadı"}.` : "Bu ay ölü stok kartına karar verilmedi; eriyen yok.",
    ...(month.transfers || month.deferred ? [`${month.transfers ? `${month.transfers} vitrin transferi onaylandı` : ""}${month.transfers && month.deferred ? "; " : ""}${month.deferred ? `radarla ${month.deferred} alım ertelendi` : ""}.`] : []),
  ];
  const actions: NowTask[] = [
    ...tasks.filter((t) => t.href === "/stok/alim-listesi"),
    { text: "Sipariş gelince Mal kabul gir; alım kartının sonucu burada sayılır.", action: "Mal kabul", href: "/mal-kabul" },
    ...(month.deadActed ? [{ text: "Ölü stok için firma arandıysa Ürün fırsatları'nda teklif taslağı hazır.", action: "Fırsatlar", href: "/musteriler/adaylar/firsatlar" }] : []),
  ];
  return { what: `Bu kutu desteden çıkan gerçek sonucu sayar: alım kartından sonra ${resultWithinDays} gün içinde gelen mal kabul "stoksuzluk önlendi", ölü stok kartından sonra çıkan adet "eridi" demektir. Kartı kapatmak değil, stoğun gerçekten değişmesi sayılır.`, why, actions };
}

export type ChecksData = { belowMin: number | null; noMin: number; noMinMovers: number; onTheWay: number; openCounts: number; missingPrice: number; missingPriceMovers: number; movementsToday: number };

export function checksExplain(c: ChecksData, tasks: NowTask[]): Explain {
  const why = [
    c.belowMin === null ? "Kritik seviyenin altında: yalnızca tüm Lokasyonları görenlere hesaplanır." : `Kritik seviyenin altında ${c.belowMin ? `${c.belowMin} ürün` : "ürün yok"}; sınırı sen koyarsın, altına inince alım kartı düşer.`,
    `Sınır girilmemiş ${c.noMin} ürün; son 90 günde çıkan ${c.noMinMovers ? `${c.noMinMovers} tanesi önemli, kalanı zaten kıpırdamıyor` : "yok, hiçbiri acil değil"}.`,
    c.onTheWay ? `${c.onTheWay} transfer yolda; teslim alınınca stoğa girer, o güne kadar iki Lokasyonda da sayılmaz.` : "Yolda transfer yok.",
    c.openCounts ? `${c.openCounts} açık sayım var; sayım bitene kadar o ürünlerin kart hesapları güvenilmez.` : "Açık sayım yok; sayılar güvenilir.",
    `Fiyatı eksik ${c.missingPrice} ürün; ${c.missingPriceMovers ? `son 90 günde çıkan ${c.missingPriceMovers} tanesi için fiyat girilmezse stok değeri ve kâr eksik hesaplanır` : "hiçbiri son 90 günde çıkmadı"}.`,
    `Bugün ${c.movementsToday} hareket kaydedildi.`,
  ];
  const actions: NowTask[] = [
    ...tasks.filter((t) => t.href !== "/stok/alim-listesi"),
    ...(c.onTheWay ? [{ text: "Yoldaki transferi teslim al.", action: "Transfer", href: "/transfer" }] : []),
    ...(c.openCounts ? [{ text: "Açık sayımı bitir.", action: "Sayım", href: "/sayim" }] : []),
  ];
  return { what: "Her sabah bu satırlara bakıyorum; kart düşmeyen ama destenin hesabını etkileyen şeyler burada. Sayı değil, ne anlama geldiği önemli.", why, actions };
}
