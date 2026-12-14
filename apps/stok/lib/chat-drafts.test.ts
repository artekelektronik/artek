import assert from "node:assert/strict";
import { test } from "node:test";
import { checkInvoiceDraft, checkPage, checkProductDraft } from "./chat-drafts";

const known = { customers: new Set(["c1"]), products: new Set(["p1"]), today: "2026-12-14" };
const invoice = (over: Record<string, unknown> = {}) => ({
  tur: "proforma",
  musteri_id: "c1",
  yeni_musteri_adi: "",
  yeni_musteri_vkn: "",
  tarih: "2026-12-15",
  kdv_orani: "20",
  fiyatlar_kdv_dahil: false,
  satirlar: [{ urun_id: "p1", aciklama: "T-25 nüve", miktar: "100", birim: "Adet", birim_fiyat: "12.5" }],
  ozet: "Proforma · ABC · 1 satır",
  ...over,
});

test("a drafted Proforma keeps known ids and writes numbers the Turkish way", () => {
  const d = checkInvoiceDraft(invoice(), known)!;
  assert.equal(d.title, "Proforma · ABC · 1 satır");
  assert.deepEqual(d.draft, {
    mode: "proforma",
    customerId: "c1",
    buyerName: "",
    buyerTaxId: "",
    issuedOn: "2026-12-15",
    kdvRate: "20",
    pricesIncludeKdv: false,
    lines: [{ description: "T-25 nüve", quantity: "100", unit: "Adet", unitPrice: "12,5", productId: "p1" }],
  });
});

test("an id the records don't have never reaches the form", () => {
  const d = checkInvoiceDraft(invoice({ musteri_id: "uydurma", yeni_musteri_adi: "Yeni Firma A.Ş.", yeni_musteri_vkn: "123 456 7890", satirlar: [{ urun_id: "yok", aciklama: "Kargo", miktar: "bir", birim: "", birim_fiyat: "" }] }), known)!;
  assert.deepEqual([d.draft.customerId, d.draft.buyerName, d.draft.buyerTaxId], [null, "Yeni Firma A.Ş.", "1234567890"]);
  assert.deepEqual(d.draft.lines[0], { description: "Kargo", quantity: "1", unit: "Adet", unitPrice: "", productId: null });
});

test("a draft with no customer at all, a bad date or a bad KDV is fixed or refused", () => {
  assert.equal(checkInvoiceDraft(invoice({ musteri_id: "", yeni_musteri_adi: " " }), known), null);
  const d = checkInvoiceDraft(invoice({ tarih: "yarın", kdv_orani: "18" }), known)!;
  assert.deepEqual([d.draft.issuedOn, d.draft.kdvRate], ["2026-12-14", "20"]);
  assert.equal(checkInvoiceDraft({ tur: "fatura" }, known), null);
});

test("a drafted Ürün is always Ticari mal or Malzeme", () => {
  const p = checkProductDraft({ kod: "TN-40", ad: "Toroid nüve 40", kategori: "Ferrit nüve", birim: "adet", ticari_mal: false, malzeme: false, aciklama: "", ozet: "" })!;
  assert.deepEqual([p.title, p.draft.isTradeGoods, p.draft.isMaterial, p.draft.description], ["TN-40 · Toroid nüve 40", true, false, null]);
  assert.equal(checkProductDraft({ kod: "", ad: "x", kategori: "y", birim: "adet", ticari_mal: true, malzeme: false, aciklama: "", ozet: "" }), null);
});

test("only a screen the person can open becomes a link", () => {
  const pages = [{ href: "/stok-girisi", label: "Stok girişi" }];
  assert.deepEqual(checkPage({ sayfa: "/stok-girisi", etiket: "" }, pages), { href: "/stok-girisi", label: "Stok girişi" });
  assert.equal(checkPage({ sayfa: "/kullanicilar", etiket: "Kullanıcılar" }, pages), null);
});
