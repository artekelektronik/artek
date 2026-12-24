import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";
import { ArrowRight, MessageCircle } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { getBlogPost } from "@/lib/blog";
import { productionCopy, productionPages, productionPath } from "@/lib/production-pages";
import { inquiryLinks } from "@/lib/inquiry";
import { getLanguageAlternates, getLocalizedPath, getOgImageUrl, getSiteUrl } from "@/lib/seo";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const messages = await getMessages({ locale });
  const metadata = (messages.metadata as Record<string, { title: string; description: string }>).ozelUretim;
  const siteUrl = await getSiteUrl();
  const url = `${siteUrl}${getLocalizedPath(locale, "/ozel-uretim")}`;
  return {
    title: metadata.title,
    description: metadata.description,
    alternates: { canonical: url, languages: getLanguageAlternates(siteUrl, "/ozel-uretim") },
    openGraph: { title: metadata.title, description: metadata.description, url, type: "website", images: [{ url: getOgImageUrl(siteUrl, locale), width: 1200, height: 630, alt: metadata.title }] },
  };
}

export default async function CustomProductionPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "ozelUretim" });
  const whatGroups = t.raw("whatGroups") as {title: string; items: string[]}[];
  const terms = t.raw("terms") as {title: string; text: string}[];
  const rfqGuide = getBlogPost("ozel-trafo-teklif-rehberi")!.translations[locale === "en" ? "en" : "tr"];
  const steps = [1, 2, 3, 4].map(n => ({ title: t(`step${n}Title`), text: t(`step${n}Text`) }));
  const whatsapp = inquiryLinks(t("title"), undefined, `${await getSiteUrl()}${getLocalizedPath(locale, "/ozel-uretim")}`, locale, "custom").whatsapp;
  const whatsappButton = (cta: string) => (
    <a href={whatsapp} data-cta={cta} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 items-center gap-2 rounded-full bg-artek-electric px-6 text-sm font-semibold text-white transition hover:bg-artek-violet">
      <MessageCircle className="size-4" aria-hidden /> {t("whatsappCta")}
    </a>
  );

  return (
    <main className="bg-artek-porcelain pt-14">
      <section className="bg-artek-navy px-6 py-16 text-white sm:py-24">
        <div className="mx-auto max-w-5xl">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-artek-sky">{t("eyebrow")}</p>
          <h1 className="mt-4 max-w-3xl text-balance text-4xl font-semibold tracking-tight sm:text-5xl">{t("title")}</h1>
          <p className="mt-6 max-w-3xl text-lg leading-8 text-slate-300">{t("intro")}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            {whatsappButton("ozel-uretim-hero")}
            <Link href="/contact" className="inline-flex h-12 items-center gap-2 rounded-full border border-white/30 px-6 text-sm font-semibold text-white transition hover:border-white">
              {t("formCta")} <ArrowRight className="size-4" />
            </Link>
            <Link href="/products" className="inline-flex h-12 items-center rounded-full border border-white/30 px-6 text-sm font-semibold text-white transition hover:border-white">
              {t("catalog")}
            </Link>
          </div>
        </div>
      </section>

      <section className="px-6 py-16 sm:py-20">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-3xl font-semibold tracking-tight text-slate-950">{t("whatTitle")}</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {whatGroups.map(group => (
              <div key={group.title} className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
                <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-artek-violet">{group.title}</h3>
                <ul className="mt-5 divide-y divide-slate-100">
                  {group.items.map(item => (
                    <li key={item} className="flex items-start gap-3 py-3.5 text-base font-medium text-slate-900">
                      <span className="mt-2 size-1.5 shrink-0 rounded-full bg-artek-electric" aria-hidden />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <ul className="mt-6 flex flex-wrap gap-x-8 gap-y-2">
            {productionPages.map(page => (
              <li key={page.slug}>
                <Link href={productionPath(page)} className="inline-block py-2 font-medium text-artek-navy underline underline-offset-4">{productionCopy(page, locale).name} →</Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="px-6 pb-16 sm:pb-20">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-3xl font-semibold tracking-tight text-slate-950">{t("processTitle")}</h2>
          <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => (
              <li key={step.title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <span className="text-xs font-bold text-artek-violet">0{index + 1}</span>
                <h3 className="mt-3 text-xl font-semibold text-slate-950">{step.title}</h3>
                <p className="mt-3 text-sm leading-6 text-slate-600">{step.text}</p>
              </li>
            ))}
          </ol>
          <Link href={`/blog/${rfqGuide}`} className="mt-8 inline-block py-2 font-medium text-artek-navy underline underline-offset-4">
            {t("guideLink")} →
          </Link>
        </div>
      </section>

      <section className="bg-artek-navy px-6 py-16 text-white sm:py-20">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-3xl font-semibold tracking-tight">{t("termsTitle")}</h2>
          <dl className="mt-8 grid gap-px overflow-hidden rounded-2xl bg-white/15 sm:grid-cols-2 lg:grid-cols-5">
            {terms.map(term => (
              <div key={term.title} className="bg-artek-blue p-6 sm:last:col-span-2 lg:last:col-span-1">
                <dt className="text-lg font-semibold">{term.title}</dt>
                <dd className="mt-3 text-sm leading-6 text-slate-300">{term.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="px-6 py-16 sm:py-20">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-3xl font-semibold tracking-tight text-slate-950">{t("sectorsTitle")}</h2>
          <p className="mt-5 max-w-3xl text-lg leading-8 text-slate-600">{t("sectorsText")}</p>
        </div>
      </section>

      <section className="px-6 pb-20">
        <div className="mx-auto flex max-w-5xl flex-col items-start gap-5 rounded-3xl bg-artek-navy p-8 text-white sm:p-12">
          <h2 className="text-2xl font-semibold tracking-tight">{t("blogText")}</h2>
          <div className="flex flex-wrap gap-3">
            {whatsappButton("ozel-uretim-bottom")}
            <Link href="/contact" className="inline-flex h-12 items-center gap-2 rounded-full border border-white/30 px-6 text-sm font-semibold text-white transition hover:border-white">
              {t("formCta")} <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
