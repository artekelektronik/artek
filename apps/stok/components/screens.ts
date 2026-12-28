// Every screen the sidebar knows; plain data so server pages can read it too. `requires` only hides links, the server checks every action.
export type Need = "notifications" | "users" | "finance" | "crm" | "activity";
export type Screen = {
  group: string;
  label: string;
  href: string;
  requires?: Need;
  under?: string; // reached from that overview, not listed; marks it while open
  sub?: string; // small heading inside the section
  title?: string; // header text, when the label alone is ambiguous
};
export const screens: Screen[] = [
  { group: "Ana sayfa", label: "Ana sayfa", href: "/" },
  { group: "Stok", label: "Genel bakış", title: "Stok · Genel bakış", href: "/stok" },
  { group: "Stok", label: "Ürünler", href: "/urunler" },
  { group: "Stok", label: "Lokasyonlar", href: "/lokasyonlar", requires: "users" },
  { group: "Stok", label: "Stok durumu", href: "/stok-durumu", under: "/stok" },
  { group: "Stok", label: "Stok hareketleri", href: "/hareketler", under: "/stok" },
  { group: "Stok", label: "Mal kabul", href: "/mal-kabul", under: "/stok" },
  { group: "Stok", label: "Stok çıkışı", href: "/stok-cikisi", under: "/stok" },
  { group: "Stok", label: "Transfer", href: "/transfer", under: "/stok" },
  { group: "Stok", label: "Stok girişi", href: "/stok-girisi", under: "/stok" },
  { group: "Stok", label: "Sayım", href: "/sayim", under: "/stok" },
  { group: "Stok", label: "Grafikler", href: "/stok/grafikler", under: "/stok" },
  { group: "Stok", label: "Alım listesi", href: "/stok/alim-listesi", under: "/stok" },
  { group: "Stok", label: "Stok özeti", href: "/stok/ozet", requires: "finance", under: "/stok" },
  { group: "Satış", label: "Genel bakış", title: "Satış · Genel bakış", href: "/satis", requires: "crm" },
  { group: "Satış", label: "Müşteriler", href: "/musteriler", requires: "crm" },
  { group: "Satış", label: "Takipler", href: "/musteriler/bugun", requires: "crm", under: "/satis" },
  { group: "Satış", label: "Adaylar", href: "/musteriler/adaylar", requires: "crm", under: "/satis" },
  { group: "Satış", label: "Ürün fırsatları", href: "/musteriler/adaylar/firsatlar", requires: "crm" }, // its own row: a daily sales screen, not a report under Genel bakış
  { group: "Satış", label: "Talepler", href: "/musteriler/talepler", requires: "crm", under: "/satis" },
  { group: "Satış", label: "Yapılamadı sebepleri", href: "/musteriler/sebepler", requires: "crm", under: "/satis" },
  { group: "Finans", label: "Genel bakış", title: "Finans · Genel bakış", href: "/finans", requires: "finance" },
  { group: "Finans", label: "Faturalar", href: "/faturalar", requires: "finance" },
  { group: "Finans", label: "Hedefler", href: "/finans/hedefler", requires: "finance" },
  { group: "Finans", label: "Fiyat hesapla", href: "/finans/fiyat-hesapla", requires: "finance", sub: "Hesaplama" },
  { group: "Finans", label: "KDV", href: "/finans/kdv", requires: "finance", sub: "Hesaplama" },
  { group: "Finans", label: "Tahsilat", href: "/finans/tahsilat", requires: "finance", under: "/finans" },
  { group: "Finans", label: "Giderler", href: "/finans/giderler", requires: "finance", under: "/finans" },
  { group: "Finans", label: "Ürün satışları", href: "/finans/urunler", requires: "finance", under: "/finans" },
  { group: "Finans", label: "Trafo kârlılığı", href: "/finans/trafo", requires: "finance", under: "/finans" },
  { group: "Finans", label: "Stok değeri", href: "/finans/stok-degeri", requires: "finance", under: "/finans" },
  { group: "Yönetim", label: "İşlem geçmişi", href: "/islem-gecmisi", requires: "activity" },
  { group: "Yönetim", label: "Bildirimler", href: "/bildirimler", requires: "notifications" },
  { group: "Yönetim", label: "Kullanıcılar", href: "/kullanicilar", requires: "users" },
];

// Screens reached from an overview rather than the sidebar.
export const reachedFrom = (overview: string) => screens.filter((s) => s.under === overview);
