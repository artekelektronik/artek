import { company } from "./company";

// The first message a visitor sends. It opens like a person would and leaves one blank to fill, so the reply can be a quote
// rather than a question back: the quantity for a part, the need for a guide, the specification for custom production.
const drafts = {
  product: {
    subject: {tr: "Bu ürün hakkında bilgi alın", en: "Enquire about this product"},
    open: {tr: "Merhaba, ferritnuve.com'daki şu ürün için fiyat ve teslim süresi istiyorum:", en: "Hello, I would like a price and lead time for this product on ferritnuve.com:"},
    blank: {tr: "Adet: ", en: "Quantity: "},
  },
  guide: {
    subject: {tr: "Teklif talebi", en: "Quote request"},
    open: {tr: "Merhaba, ferritnuve.com'da şu rehberi okudum:", en: "Hello, I read this guide on ferritnuve.com:"},
    blank: {tr: "Şu konuda teklif istiyorum: ", en: "I would like a quote for: "},
  },
  custom: {
    subject: {tr: "Özel üretim teklif talebi", en: "Custom production quote request"},
    open: {tr: "Merhaba, projeme özel transformatör veya bobin için teklif istiyorum.", en: "Hello, I would like a quote for a custom transformer or inductor for my project."},
    blank: {tr: "Güç, giriş ve çıkış gerilimi, frekans, adet: ", en: "Power, input and output voltage, frequency, quantity: "},
  },
};
export function inquiryLinks(name: string, code: string | undefined, url: string, locale: string, kind: keyof typeof drafts = "product") {
  const lang = locale === "en" ? "en" : "tr";
  const draft = drafts[kind];
  const subject = draft.subject[lang];
  const body = [draft.open[lang], name, code ? `${lang === "en" ? "Code" : "Kod"}: ${code}` : undefined, draft.blank[lang], "", url].filter(line => line !== undefined).join("\n");
  return {
    whatsapp: `https://wa.me/${company.whatsapp}?text=${encodeURIComponent(body)}`,
    email: `mailto:${company.email}?subject=${encodeURIComponent(`${subject}: ${name}`)}&body=${encodeURIComponent(body)}`,
  };
}
