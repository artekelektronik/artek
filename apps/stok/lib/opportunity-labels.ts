// Client-safe words of the Ürün fırsatları screen. No database import.

export const stageLabels = { incele: "İncele", taslak: "Taslak", takip: "Takip", kapali: "Kapalı" } as const;
export type Stage = keyof typeof stageLabels;
export const stages = Object.keys(stageLabels) as Stage[];

// Why a firm is on the list. The EMI report's five signals, the other products' code/size/series/family signals, and ours.
export const signalLabels: Record<string, string> = {
  fazla_stok: "Fazla stok",
  ayni_kod: "Aynı ürün kodu",
  filtre: "Filtre satışı",
  komponent: "Komponent satışı",
  cihaz: "Cihaz ve servis",
  kod: "Kod eşleşti",
  olcu: "Aynı ölçü",
  seri: "Aynı seri",
  aile: "Ürün ailesi",
  uyusmazlik: "Farklı varyant",
  elle: "Elle eklendi",
  talep: "Açık talep",
  alim: "Önceki alım",
  teklif: "Önceki teklif",
  aday: "Aday notu",
};
export const reportSignals = ["fazla_stok", "ayni_kod", "filtre", "komponent", "cihaz", "kod", "olcu", "seri", "aile", "uyusmazlik"] as const;
export const signalLabel = (signal: string) => signalLabels[signal] ?? signal;

// The short grade in the list row: how strong the evidence is.
export const gradeFor = (signal: string) =>
  signal === "ayni_kod" || signal === "kod" ? "Kod eşleşti" : signal === "fazla_stok" ? "Öncelikli" : signal === "olcu" ? "Ölçü" : signal === "seri" ? "Seri" : signal === "aile" ? "Aile" : signal === "uyusmazlik" ? "Kod farklı" : signal === "cihaz" ? "Olası kullanım" : signal === "elle" ? "İncele" : signal === "alim" ? "Önceki alıcı" : signal === "talep" ? "Talep" : "Katalog";
export const strongSignals = new Set(["ayni_kod", "kod", "fazla_stok", "olcu", "alim", "talep"]);

export const channelLabels = { telefon: "Telefon", eposta: "E-posta", whatsapp: "WhatsApp", yuz_yuze: "Yüz yüze" } as const;
export type Channel = keyof typeof channelLabels;
export const channels = Object.keys(channelLabels) as Channel[];

// What a contact ended with. The first three need a follow-up day; the last two close this opportunity only.
export const outcomes = ["Yanıt bekleniyor", "Görüşüldü", "Teklif istendi", "Bu ürünle ilgilenmiyor", "Görüşme tamamlandı, takip gerekmiyor"] as const;
export type ContactOutcome = (typeof outcomes)[number];
export const closingOutcomes: readonly string[] = outcomes.slice(3);

export const blockReason = "Rakip · Bilgi paylaşma";
export const closeReasons = ["Ürün uygun değil", "Kaynak yetersiz", "Mevcut müşteri", "İlgilenmiyor", "Diğer"] as const;

export const stockStateLabels = {
  teyit_bekliyor: "Teyit bekliyor",
  kontrol_edildi: "Kontrol edildi",
  stok_yok: "Stok yok",
  rezerve: "Rezerve",
  kod_uyusmuyor: "Kod uyuşmuyor",
} as const;
export const warningStockStates = new Set(["stok_yok", "rezerve", "kod_uyusmuyor"]);

// Özel yapım: what Artek winds to order, as the invoices show it. Not a stock product; the work is keyed by this id.
export const customWorks = [
  { key: "ozel:trafo", title: "Özel trafo", sub: "Siparişe göre sarılan güç, SMPS ve akım trafoları", family: "trafo" },
  { key: "ozel:bobin", title: "Özel bobin", sub: "Siparişe göre sarılan bobin, endüktör ve filtre bobinleri", family: "bobin" },
] as const;
export type CustomWorkKey = (typeof customWorks)[number]["key"];
export const customWork = (key: string) => customWorks.find((w) => w.key === key);

export const markets = ["Türkiye", "Avrupa", "Almanya", "İtalya", "Dünya"] as const;
export const researchKinds = ["Üreticiler", "Distribütörler", "Stok fazlası alıcıları", "Servisler"] as const;
export type ResearchKind = (typeof researchKinds)[number];

export const pageSize = 6;

// dd.mm.yyyy for a YYYY-MM-DD day.
export const dayText = (day: string | null | undefined) => (day ? day.split("-").reverse().join(".") : "");
