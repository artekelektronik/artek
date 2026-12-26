import { normFirm } from "./lead-match";
import type { ResearchKind } from "./opportunity-labels";

// Pure text rules of Ürün fırsatları: how codes are compared, how firms and sites are identified, and the words of the
// e-mail draft and the research brief. No database import.

// Separators and case are ignored; sizes, decimal marks, material class and code suffix are kept: "13,5" is "13.5"
// and never "13"; "ETD49" is not "ETD490".
export function codeKey(text: string) {
  return text
    .normalize("NFKC")
    .replace(/İ/g, "i")
    .toLowerCase()
    .replace(/(\d),(\d)/g, "$1.$2")
    .replace(/[^\p{L}\p{N}.]/gu, "")
    .replace(/\.(?!\d)|(?<!\d)\./g, "");
}

const tokensOf = (text: string) => text.split(/[\s|;:()[\]"'«»,]+/u).filter(Boolean);
const separator = /[-/_]/;

// How a text relates to a part code: "kod" when the code is written out whole (spaces inside it allowed, "IH 0342 H"),
// "seri" when the code is the base before a suffix (6ET1-F7003 for 6ET1); otherwise nothing. ETD490 is never ETD49,
// and a code of fewer than 3 characters never matches.
export function codeMatch(text: string, code: string | null | undefined): "kod" | "seri" | null {
  if (!code) return null;
  const wanted = codeKey(code);
  if (wanted.length < 3) return null;
  const tokens = tokensOf(text);
  let series = false;
  for (let i = 0; i < tokens.length; i++) {
    let acc = "";
    for (let j = i; j < tokens.length && j < i + 6; j++) {
      const before = acc;
      acc += codeKey(tokens[j]);
      if (acc === wanted) return "kod";
      if (acc.length >= wanted.length) {
        // The base before the first separator of this token, with the tokens before it: the series.
        if (separator.test(tokens[j]) && before + codeKey(tokens[j].split(separator)[0]) === wanted) series = true;
        break;
      }
    }
  }
  return series ? "seri" : null;
}

// A site's host without www, lower-case; empty when the text isn't a URL or host.
export function hostOf(site: string | null | undefined) {
  if (!site) return "";
  const raw = site.trim();
  try {
    const url = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(raw) ? raw : `https://${raw}`);
    return url.hostname.toLowerCase().replace(/^www\./, "").replace(/\.$/, "");
  } catch {
    return "";
  }
}

const ourHosts = ["ferritnuve.com", "artekelektronik.com"];
const isIp = (host: string) => /^(\d+\.){3}\d+$/.test(host) || host.includes(":");

// Only a public https address of someone else's site: no credentials, port, IP, local name or Artek's own site.
export function safeUrl(value: string): string | null {
  let url: URL;
  if (/\s/.test(value.trim())) return null;
  try {
    url = new URL(value.trim());
  } catch {
    return null;
  }
  const host = url.hostname.toLowerCase().replace(/^www\./, "");
  if (url.protocol !== "https:" || url.username || url.password || url.port) return null;
  if (!/^(?:[a-z0-9-]+\.)+[a-z]{2,}$/.test(host) || isIp(host)) return null;
  if (host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local") || host.endsWith(".internal")) return null;
  if (ourHosts.some((ours) => host === ours || host.endsWith(`.${ours}`))) return null;
  return url.href;
}

// One firm's identity for the Rakip rule: the same cleaned name, or the same site (a subdomain counts).
export type FirmKey = { normName: string; domain: string | null };
export const firmKey = (name: string, site?: string | null): FirmKey => ({ normName: normFirm(name), domain: hostOf(site) || null });
export function sameFirm(a: FirmKey, b: FirmKey) {
  if (a.normName.length >= 2 && a.normName === b.normName) return true;
  if (a.domain && b.domain) return a.domain === b.domain || a.domain.endsWith(`.${b.domain}`) || b.domain.endsWith(`.${a.domain}`);
  return false;
}

// Product families, from the catalogue's own names; the first question and the research brief depend on them.
// match: a pattern for how a lead's research names it, when the term's words are too strict; a string, so it can reach the browser.
export type Family = { key: string; title: string; term: string; use: string; match?: string };
export const familyMatches = (f: Family, text: string) => Boolean(f.match && new RegExp(f.match, "i").test(text));
const families: Family[] = [
  { key: "trafo", title: "Özel trafolar", term: "Özel sargılı trafo", use: "güç kaynakları, pano ve ölçüm cihazları, endüstriyel makineler", match: "trafo|transformat|transformer" },
  { key: "bobin", title: "Özel bobinler", term: "Özel sargılı bobin", use: "endüktör, filtre bobini ve manyetik bileşen kullanan cihazlar", match: "bobin|sargı|sarım|endüktör|induktör|inductor|coil" },
  { key: "emi", title: "EMI filtreleri", term: "Şebeke filtresi", use: "şebeke girişli cihazlar, güç kaynakları ve pano sistemleri" },
  { key: "cable", title: "Klipsli kablo ferritleri", term: "Klipsli ferrit", use: "kablo demetleri, adaptörler ve veri kabloları" },
  { key: "flex", title: "Yassı kablo filtreleri", term: "Flex kablo filtresi", use: "ekran ve yassı kablo montajı" },
  { key: "rod", title: "Çubuk ferritler", term: "Çubuk ferrit", use: "anten ve endüktif bobin sarımı" },
  { key: "etd", title: "ETD nüveler", term: "ETD ferrit nüve", use: "anahtarlamalı güç kaynağı trafoları ve özel trafo sarımı" },
  { key: "ee", title: "EE nüveler", term: "EE ferrit nüve", use: "anahtarlamalı güç kaynakları ve yüksek frekans trafoları" },
  { key: "uu", title: "U, UU ve UY nüveler", term: "U ve UU ferrit nüve", use: "güç trafoları ve özel manyetik bileşenler" },
  { key: "i", title: "I nüveler", term: "I ferrit nüve", use: "özel trafo ve bobin sistemleri" },
  { key: "iron", title: "Demir tozu toroidler", term: "Demir tozu toroid", use: "güç endüktörleri ve filtre bobinleri" },
  { key: "ring", title: "Ferrit toroidler", term: "Ferrit toroid", use: "bobin ve akım trafosu üretimi" },
  { key: "spool", title: "Makaralar", term: "Ferrit makara", use: "özel bobin ve endüktör sarımı" },
  { key: "other", title: "Diğer ürünler", term: "Manyetik bileşen", use: "endüktif bileşen üretimi" },
];
export const familyByKey = (key: string) => families.find((f) => f.key === key) ?? families[families.length - 1];

export function familyOf(p: { name: string; category?: string | null; productType?: string | null; subCategory?: string | null }): Family {
  const text = `${p.name} ${p.category ?? ""} ${p.productType ?? ""} ${p.subCategory ?? ""}`.replace(/İ/g, "i").toLowerCase();
  const key =
    /filter|filtre|emi/.test(text) && /flex|yassı/.test(text) ? "flex"
    : /filter|filtre|emi|power filter/.test(text) ? "emi"
    : /kablo|clamp|clip|klips|zcat/.test(text) ? "cable"
    : /\brod\b|çubuk/.test(text) ? "rod"
    : /\betd\b/.test(text) ? "etd"
    : /\bee\b|\befd\b|\ber\b|\bpq\b/.test(text) ? "ee"
    : /\buu\b|\buur\b|\buy\b|\bu\b/.test(text) ? "uu"
    : /^i\s|\bi\s*\d/.test(text) ? "i"
    : /demir tozu|iron|-26\b|-52\b/.test(text) ? "iron"
    : /makara|spool/.test(text) ? "spool"
    : /^t\s|toroid|halka|\bt\s*\d/.test(text) ? "ring"
    : "other";
  return familyByKey(key);
}

// What to ask first. Never a price, stock or delivery promise; for a variant mismatch, the suffix question.
export function firstQuestion(product: { name: string; category?: string | null } | null, groupTitle: string | null, signal: string, family?: Family) {
  const fam = product ? familyOf(product) : (family ?? null);
  const name = product?.name ?? groupTitle ?? "bu ürün";
  if (signal === "uyusmazlik") return `${name} için elinizdeki sürümden farklı bir kod kullanıyor musunuz? Hangi son ek gerekiyor?`;
  switch (fam?.key ?? "") {
    case "trafo":
      return `Siparişe göre sarılan trafo ihtiyacınız oluyor mu? Hangi güç aralığı ve adetlerle çalışıyorsunuz?`;
    case "bobin":
      return `Siparişe göre sarılan bobin veya endüktör ihtiyacınız oluyor mu? Hangi değerler ve adetlerle çalışıyorsunuz?`;
    case "emi":
      return `${name} için stok yenileme veya yeni proje ihtiyacınız var mı?`;
    case "cable":
      return `${name} için hangi kablo çapı, gövde boyu ve empedansı arıyorsunuz?`;
    case "etd":
    case "ee":
    case "uu":
    case "i":
      return `${name} nüvelerini dışarıdan mı tedarik ediyorsunuz? Hangi malzeme ve hava aralığı gerekiyor?`;
    case "rod":
      return `${name} için alım yapıyor musunuz? Hangi ölçüyü, malzemeyi ve çalışma frekansını arıyorsunuz?`;
    case "iron":
    case "ring":
      return `${name} için alım yapıyor musunuz? Aradığınız malzemeyi ve ölçüleri paylaşabilir misiniz?`;
    default:
      return `${name} için dışarıdan alım yapıyor musunuz? Aradığınız teknik özellikler neler?`;
  }
}

export const subjectFor = (workName: string) => `${workName} hakkında · Artek Elektronik`;

// The e-mail draft: a greeting, the first question, a sign-off. Nothing about price, stock, delivery or equivalence.
export function makeDraft(question: string) {
  return `Merhaba,\n\nArtek Elektronik’ten yazıyorum. ${question.trim()}\n\nTeşekkürler,\nArtek Elektronik`;
}

// What may leave the building about a product: its name, family and the maker's public part number. Never the Artek stock
// code, a customer, a supplier, a price, a quantity or an internal note.
export function shareableProduct(product: { name: string; category?: string | null; manufacturerCode?: string | null } | null, group: { title: string; sub: string } | null) {
  if (product) return `${product.name} (${[familyOf(product).term, product.manufacturerCode].filter(Boolean).join(", ")})`;
  return group ? `${group.title} · ${group.sub}` : "";
}

const intentFor: Record<ResearchKind, (use: string) => string> = {
  Üreticiler: (use) => `Aday uygulamalar arasında ${use} alanlarını incele. Kendi üretiminde bu ürünü kullanabileceğine dair açık dayanak ara.`,
  Distribütörler: () => "Bu parçayı veya aynı ürün ailesini kataloğunda listeleyen distribütörleri seç.",
  "Stok fazlası alıcıları": () => "Fazla elektronik komponent stoğu satın aldığını açıkça belirten firmaları seç.",
  Servisler: () => "İlgili parça değişimini veya onarım hizmetini belgeleyen servisleri seç.",
};

export function researchBrief(productText: string, family: Family, market: string, kind: ResearchKind) {
  return `${market} pazarında ${productText} için en fazla 15 potansiyel firma araştır. Hedef grup ${kind}. ${intentFor[kind](family.use)} Her firma için kendi sitesinde ürüne veya uygulamaya dair doğrudan ve güncel kanıt bul. Tam kod ile yalnız aile benzerliğini ayır. Satın alma niyeti veya teknik eşdeğerlik varsayma. Artek, pazar yerleri, tekrarlar ve kişisel iletişim bilgilerini çıkar. Doğrulanamayanları atla. Başlık veya tablo kullanma. Her satırı “Firma | https://kaynak.example | Somut gerekçe” biçiminde yaz.`;
}

export const webQuery = (workName: string, family: Family, market: string, kind: ResearchKind) => [workName, family.term, market, kind, "-site:ferritnuve.com"].join(" ");
