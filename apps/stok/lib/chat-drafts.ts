// What the assistant may propose besides Takipler: a filled Fatura / Proforma, a new Ürün, a link to a screen.
// Its tool input is checked here before a button is shown; pure, so tests import it directly.
import { z } from "zod";
import type { InvoiceDraft, ProductDraft } from "../db/schema";
import { normalizeDecimal } from "./decimal";
import { kdvRates } from "./finance-calc";

const units = ["adet", "takim", "rulo", "kg", "metre"] as const;

export const invoiceDraftTool = {
  name: "fatura_taslagi",
  description:
    "Kullanıcı bir fatura ya da proforma kesmek istediğinde formu doldurur. Hiçbir şeyi kaydetmez: kullanıcıya dolu formu açan bir buton gösterir, kullanıcı kontrol edip kendisi kaydeder.",
  strict: true,
  input_schema: {
    type: "object",
    properties: {
      tur: { type: "string", enum: ["proforma", "fatura"] },
      musteri_id: { type: "string", description: "Kayıtlardaki müşteri id'si; yeni bir firmaysa boş" },
      yeni_musteri_adi: { type: "string", description: "Müşteri kayıtlarda yoksa firma adı, yoksa boş" },
      yeni_musteri_vkn: { type: "string", description: "Yeni firmanın VKN / TCKN'si, bilinmiyorsa boş" },
      tarih: { type: "string", description: "YYYY-AA-GG; söylenmediyse bugün" },
      kdv_orani: { type: "string", enum: kdvRates.map(String) },
      fiyatlar_kdv_dahil: { type: "boolean" },
      satirlar: {
        type: "array",
        items: {
          type: "object",
          properties: {
            urun_id: { type: "string", description: "Katalogdaki ürün id'si; katalogda yoksa (işçilik, kargo) boş" },
            aciklama: { type: "string" },
            miktar: { type: "string", description: "Sayı, ör. 100 ya da 2,5" },
            birim: { type: "string", description: "Adet, Kg, Metre …" },
            birim_fiyat: { type: "string", description: "TL, KDV hariç (fiyatlar_kdv_dahil değilse); bilinmiyorsa boş" },
          },
          required: ["urun_id", "aciklama", "miktar", "birim", "birim_fiyat"],
          additionalProperties: false,
        },
      },
      ozet: { type: "string", description: "Butonda görünen kısa özet, ör. 'Proforma · ABC Elektronik · 2 satır'" },
    },
    required: ["tur", "musteri_id", "yeni_musteri_adi", "yeni_musteri_vkn", "tarih", "kdv_orani", "fiyatlar_kdv_dahil", "satirlar", "ozet"],
    additionalProperties: false,
  },
} as const;

export const productDraftTool = {
  name: "urun_taslagi",
  description: "Kullanıcı kataloğa yeni bir ürün eklemek istediğinde ürün formunu doldurur. Hiçbir şeyi kaydetmez: dolu formu açan bir buton gösterir.",
  strict: true,
  input_schema: {
    type: "object",
    properties: {
      kod: { type: "string", description: "Ürün kodu; söylenmediyse katalogdaki benzerlerine göre öner" },
      ad: { type: "string" },
      kategori: { type: "string", description: "Katalogdaki kategorilerden biri, uymuyorsa yeni" },
      birim: { type: "string", enum: [...units] },
      ticari_mal: { type: "boolean", description: "Satılıyor mu" },
      malzeme: { type: "boolean", description: "Üretimde kullanılıyor mu" },
      aciklama: { type: "string" },
      ozet: { type: "string" },
    },
    required: ["kod", "ad", "kategori", "birim", "ticari_mal", "malzeme", "aciklama", "ozet"],
    additionalProperties: false,
  },
} as const;

// `pages`: the screens this person can open, as "href — label".
export const pageTool = (pages: { href: string; label: string }[]) =>
  ({
    name: "sayfa_ac",
    description: "Kullanıcının yapmak istediği iş bir ekranda yapılıyorsa o ekrana giden bir buton gösterir.",
    strict: true,
    input_schema: {
      type: "object",
      properties: { sayfa: { type: "string", enum: pages.map((p) => p.href) }, etiket: { type: "string", description: "Butondaki kısa yazı, ör. 'Faturalar’a git'" } },
      required: ["sayfa", "etiket"],
      additionalProperties: false,
    },
  }) as const;

const invoiceInput = z.object({
  tur: z.enum(["proforma", "fatura"]),
  musteri_id: z.string(),
  yeni_musteri_adi: z.string(),
  yeni_musteri_vkn: z.string(),
  tarih: z.string(),
  kdv_orani: z.string(),
  fiyatlar_kdv_dahil: z.boolean(),
  satirlar: z.array(z.object({ urun_id: z.string(), aciklama: z.string(), miktar: z.string(), birim: z.string(), birim_fiyat: z.string() })).min(1),
  ozet: z.string(),
});

const comma = (v: string | null) => (v === null ? "" : v.replace(".", ","));

// Unknown ids are dropped (a Müşteri becomes new, a line "not in the catalogue"); numbers that don't read are left for the person.
export function checkInvoiceDraft(input: unknown, known: { customers: Set<string>; products: Set<string>; today: string }): { title: string; draft: InvoiceDraft } | null {
  const parsed = invoiceInput.safeParse(input);
  if (!parsed.success) return null;
  const d = parsed.data;
  const customerId = known.customers.has(d.musteri_id) ? d.musteri_id : null;
  if (!customerId && !d.yeni_musteri_adi.trim()) return null;
  return {
    title: d.ozet.trim() || (d.tur === "proforma" ? "Proforma" : "Fatura"),
    draft: {
      mode: d.tur,
      customerId,
      buyerName: customerId ? "" : d.yeni_musteri_adi.trim(),
      buyerTaxId: customerId ? "" : d.yeni_musteri_vkn.replace(/\D/g, ""),
      issuedOn: z.iso.date().safeParse(d.tarih).success ? d.tarih : known.today,
      kdvRate: kdvRates.map(String).includes(d.kdv_orani) ? d.kdv_orani : "20",
      pricesIncludeKdv: d.fiyatlar_kdv_dahil,
      lines: d.satirlar.map((l) => ({
        description: l.aciklama.trim(),
        quantity: comma(normalizeDecimal(l.miktar)) || "1",
        unit: l.birim.trim() || "Adet",
        unitPrice: comma(normalizeDecimal(l.birim_fiyat)),
        productId: known.products.has(l.urun_id) ? l.urun_id : null,
      })),
    },
  };
}

const productInput = z.object({
  kod: z.string().trim().min(1),
  ad: z.string().trim().min(1),
  kategori: z.string().trim().min(1),
  birim: z.enum(units),
  ticari_mal: z.boolean(),
  malzeme: z.boolean(),
  aciklama: z.string().trim(),
  ozet: z.string().trim(),
});

export function checkProductDraft(input: unknown): { title: string; draft: ProductDraft } | null {
  const parsed = productInput.safeParse(input);
  if (!parsed.success) return null;
  const p = parsed.data;
  return {
    title: p.ozet || `${p.kod} · ${p.ad}`,
    // An Ürün must be one or the other; a sale is the likelier.
    draft: { code: p.kod, name: p.ad, category: p.kategori, unit: p.birim, isTradeGoods: p.ticari_mal || !p.malzeme, isMaterial: p.malzeme, description: p.aciklama || null },
  };
}

export function checkPage(input: unknown, pages: { href: string; label: string }[]) {
  const parsed = z.object({ sayfa: z.string(), etiket: z.string().trim() }).safeParse(input);
  const page = parsed.success ? pages.find((p) => p.href === parsed.data.sayfa) : undefined;
  return page && parsed.success ? { href: page.href, label: parsed.data.etiket || page.label } : null;
}
