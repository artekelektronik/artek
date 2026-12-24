import { blogPosts, englishBlogPosts } from "./blog";
import { company } from "./company";
import { productionPages, productionPath } from "./production-pages";
import { groupName, productGroups } from "./product-taxonomy";

// llms.txt (llmstxt.org): a plain Markdown summary of the site for AI assistants, built from the same data as the pages.
export function llmsText(siteUrl: string) {
  const guides = (posts: typeof blogPosts) => posts.map(post => `- [${post.title}](${siteUrl}${post.locale === "en" ? "/en" : ""}/blog/${post.slug}): ${post.description}`);
  return [
    `# ${company.name}`,
    "",
    `> ${company.name} (ferritnuve.com) is an electronic and magnetic components company in Karaköy, İstanbul, Türkiye, active since 1987. Since 2008 it has produced transformers and coils to customers' specifications, for customers in Türkiye and abroad. Its online catalog covers ferrite cores, iron powder cores and power / EMI filters. The catalog shows no prices or stock: customers send an enquiry by form, phone, WhatsApp or email.`,
    "",
    "The site is bilingual: Turkish pages are at the root, English pages under /en.",
    "",
    "## Custom transformer and coil production",
    "",
    "- Produced to order: SMPS and high-frequency ferrite transformers, laminated 50/60 Hz power transformers, toroidal mains transformers, isolation transformers, current transformers, common-mode chokes, toroid and rod-core power inductors, air-core coils.",
    "- Power range 1 W to 10 kVA; higher powers on request.",
    "- Quote within 2 days at the latest; no fixed minimum quantity; lead time depends on the materials and is stated in the quote.",
    "- A paid sample is made first; series production starts after the customer approves it.",
    "- Customers include defence industry projects, universities and large R&D projects such as robotics.",
    `- [Custom production](${siteUrl}/en/ozel-uretim) (Turkish: ${siteUrl}/ozel-uretim)`,
    ...productionPages.map(page => `- [${page.en.name}](${siteUrl}/en${productionPath(page)}) (Turkish: ${siteUrl}${productionPath(page)}): ${page.en.description}`),
    `- [Transformers](${siteUrl}/en/transformator) and [bobbins](${siteUrl}/en/bobin)`,
    `- [What to send for a custom transformer quote](${siteUrl}/en/blog/custom-transformer-rfq-guide)`,
    "",
    "## Contact",
    "",
    `- Email: ${company.email}`,
    ...company.phones.map(phone => `- Phone: ${phone.href.replace("tel:", "")}`),
    `- Address: Erişteci Sokak Abed Han No: 7/1, Karaköy, İstanbul, Türkiye`,
    `- [Enquiry form](${siteUrl}/en/contact)`,
    "",
    "## Product catalog",
    "",
    `- [All products](${siteUrl}/en/products)`,
    ...productGroups.map(group => `- [${groupName(group, "en")}](${siteUrl}/en${group.href})`),
    "",
    "## Technical guides (English)",
    "",
    ...guides(englishBlogPosts),
    "",
    "## Teknik rehberler (Türkçe)",
    "",
    ...guides(blogPosts),
    "",
    "## Company",
    "",
    `- [Glossary](${siteUrl}/en/sozluk): short, sourced definitions of ferrite core and EMI filter terms (Turkish: ${siteUrl}/sozluk)`,
    `- [Frequently asked questions](${siteUrl}/en/faq): technical answers (AL value, air gap, MnZn/NiZn ferrite, common-mode chokes) and the quote process`,
    `- [About](${siteUrl}/en/about)`,
    `- [Certificates](${siteUrl}/en/certificates)`,
    "",
  ].join("\n");
}
