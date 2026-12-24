import { groupName, productGroups } from "./product-taxonomy";
import { getLocalizedPath } from "./seo";

// Public contact details. legalName is the registered company name, used where the law asks for it (privacy notice).
export const company = {
  name: "Artek Elektronik",
  legalName: "Artek Elektronik Sanayi ve Ticaret Limited Şirketi",
  email: "artek@ferritnuve.com",
  phones: [{label: "0212 252 11 68", href: "tel:+902122521168"}, {label: "0532 718 33 64", href: "tel:+905327183364"}],
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_PHONE || "905327183364",
  address: "Ferrit Nüve Erişteci Sokak Abed Han No: 7/1 Karaköy - İstanbul",
  map: "https://maps.google.com/?q=" + encodeURIComponent("Erişteci Sokak Abed Han No: 7/1 Karaköy İstanbul"),
  instagram: "https://www.instagram.com/artekferritnuve/",
} as const;

// The one business node every page carries; blog posts point to it by @id so search engines and AI see one Artek.
export function businessStructuredData(siteUrl: string, locale: string, description: string) {
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${siteUrl}/#business`,
    name: company.name,
    url: siteUrl,
    description,
    telephone: company.phones.map(p => p.href.replace("tel:", "")),
    email: company.email,
    address: {"@type": "PostalAddress", streetAddress: "Erişteci Sokak Abed Han No: 7/1", addressLocality: "Karaköy", addressRegion: "İstanbul", addressCountry: "TR"},
    hasMap: company.map,
    sameAs: [company.instagram],
    knowsAbout: [...productGroups.map(group => groupName(group, locale)), ...(locale === "en" ? ["Custom transformer manufacturing", "Custom inductor and coil manufacturing"] : ["Özel transformatör üretimi", "Özel bobin ve indüktör üretimi"])],
    hasOfferCatalog: {"@type": "OfferCatalog", name: locale === "en" ? "Product catalog" : "Ürün kataloğu", url: `${siteUrl}${getLocalizedPath(locale, "/products")}`},
  };
}
