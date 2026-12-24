import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { QuoteForm } from "@/components/quote-form";
import { getBlogPost } from "@/lib/blog";
import { productionCopy, productionPages, productionPath, productionStructuredData } from "@/lib/production-pages";
import { getLanguageAlternates, getLocalizedPath, getOgImageUrl, getSiteUrl } from "@/lib/seo";

type Props = { params: Promise<{ locale: string; slug: string }> };

export function generateStaticParams() {
  return ["tr", "en"].flatMap(locale => productionPages.map(page => ({ locale, slug: page.slug })));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const page = productionPages.find(page => page.slug === slug);
  if (!page) return { robots: { index: false, follow: true } };
  const { metaTitle: title, description } = productionCopy(page, locale);
  const siteUrl = await getSiteUrl();
  const url = `${siteUrl}${getLocalizedPath(locale, productionPath(page))}`;
  return {
    title,
    description,
    alternates: { canonical: url, languages: getLanguageAlternates(siteUrl, productionPath(page)) },
    openGraph: { title, description, url, type: "website", images: [{ url: getOgImageUrl(siteUrl, locale), width: 1200, height: 630, alt: title }] },
  };
}

export default async function ProductionPage({ params }: Props) {
  const { locale, slug } = await params;
  const page = productionPages.find(page => page.slug === slug);
  if (!page) notFound();
  setRequestLocale(locale);
  const tr = locale !== "en";
  const copy = productionCopy(page, locale);
  const facts = tr
    ? [["Güç aralığı", "1 W – 10 kVA"], ["Teklif", "En geç 2 gün"], ["Minimum adet", "Yok"], ["Numune", "Ücretli, seri üretimden önce"]]
    : [["Power range", "1 W – 10 kVA"], ["Quote", "Within 2 days"], ["Minimum quantity", "None"], ["Sample", "Paid, before series production"]];
  const guides = page.guides.map(guide => {
    const post = getBlogPost(guide)!;
    return tr ? post : getBlogPost(post.translations.en, "en")!;
  });
  const h2 = "text-3xl font-semibold tracking-tight text-slate-950";

  return (
    <main className="bg-artek-porcelain pt-14">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productionStructuredData(page, locale, await getSiteUrl())).replace(/</g, "\\u003c") }} />
      <section className="bg-artek-navy px-6 py-14 text-white sm:py-20">
        <div className="mx-auto max-w-5xl">
          <nav aria-label={tr ? "İçerik yolu" : "Breadcrumb"} className="flex flex-wrap gap-2 text-sm text-slate-300">
            <Link href="/">{tr ? "Ana sayfa" : "Home"}</Link><span aria-hidden>/</span>
            <Link href="/ozel-uretim">{tr ? "Özel üretim" : "Custom production"}</Link><span aria-hidden>/</span>
            <span aria-current="page">{copy.name}</span>
          </nav>
          <h1 className="mt-6 max-w-3xl text-balance text-4xl font-semibold tracking-tight sm:text-5xl">{copy.title}</h1>
          <p className="mt-6 max-w-3xl text-lg leading-8 text-slate-300">{copy.lead}</p>
          <a href="#teklif" className="mt-8 inline-flex h-12 items-center gap-2 rounded-full bg-artek-electric px-6 text-sm font-semibold text-white transition hover:bg-artek-violet">
            {tr ? "Teklif isteyin" : "Request a quote"} <ArrowRight className="size-4" />
          </a>
          <dl className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-white/15 lg:grid-cols-4">
            {facts.map(([label, value]) => (
              <div key={label} className="bg-artek-blue p-5">
                <dt className="text-sm text-slate-300">{label}</dt>
                <dd className="mt-1 text-lg font-semibold leading-snug">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="px-6 py-16 sm:py-20">
        <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <h2 className={h2}>{copy.madeTitle}</h2>
            <dl className="mt-6 divide-y divide-slate-200">
              {copy.made.map(item => (
                <div key={item.title} className="py-5">
                  <dt className="text-lg font-semibold text-slate-950">{item.title}</dt>
                  <dd className="mt-2 leading-7 text-slate-600">{item.text}</dd>
                </div>
              ))}
            </dl>
          </div>
          <figure>
            <div className="relative aspect-video overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <Image src={page.image} alt={copy.imageAlt} fill sizes="(max-width: 1024px) 100vw, 32rem" className="object-contain" />
            </div>
            <figcaption className="mt-3 text-sm leading-6 text-slate-600">{copy.imageCaption}</figcaption>
          </figure>
        </div>
      </section>

      <section className="px-6 pb-16 sm:pb-20">
        <div className="mx-auto max-w-5xl">
          <h2 className={h2}>{tr ? "Talepten üretime" : "From enquiry to production"}</h2>
          <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {copy.steps.map((step, index) => (
              <li key={step.title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <span className="text-xs font-bold text-artek-violet">0{index + 1}</span>
                <h3 className="mt-3 text-xl font-semibold text-slate-950">{step.title}</h3>
                <p className="mt-3 text-sm leading-6 text-slate-600">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="teklif" className="scroll-mt-14 px-6 pb-16 sm:pb-20">
        <div className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm lg:grid-cols-[0.85fr_1.15fr]">
          <div className="bg-artek-mist p-6 sm:p-10">
            <h2 className="text-2xl font-semibold text-artek-ink">{tr ? "Teklif için neler gerekir?" : "What to send for a quote"}</h2>
            <p className="mt-3 leading-7 text-slate-700">{copy.sendIntro}</p>
            <ul className="mt-5 space-y-3">
              {copy.send.map(item => (
                <li key={item} className="flex items-start gap-3 leading-6 text-slate-900">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-artek-electric" aria-hidden />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="min-w-0 p-6 sm:p-10">
            <h2 className="mb-6 text-2xl font-semibold text-artek-ink">{tr ? "Teklif isteyin" : "Request a quote"}</h2>
            <QuoteForm subject={copy.name} example={copy.example} />
          </div>
        </div>
      </section>

      <section className="px-6 pb-16 sm:pb-20">
        <div className="mx-auto max-w-5xl">
          <h2 className={h2}>{tr ? "Sık sorulan sorular" : "Frequently asked questions"}</h2>
          <dl className="mt-6 divide-y divide-slate-200">
            {copy.faq.map(item => (
              <div key={item.question} className="py-6">
                <dt className="text-lg font-semibold text-slate-950">{item.question}</dt>
                <dd className="mt-2 max-w-3xl leading-7 text-slate-600">{item.answer}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="px-6 pb-20">
        <div className="mx-auto grid max-w-5xl gap-10 border-t border-slate-200 pt-10 sm:grid-cols-2">
          <div>
            <h2 className="text-xl font-semibold text-slate-950">{tr ? "İlgili rehberler" : "Related guides"}</h2>
            <ul className="mt-4 space-y-2">
              {guides.map(post => <li key={post.slug}><Link href={`/blog/${post.slug}`} className="inline-block py-1 leading-6 underline underline-offset-4">{post.title}</Link></li>)}
            </ul>
          </div>
          <div>
            <h2 className="text-xl font-semibold text-slate-950">{tr ? "Diğer üretimlerimiz" : "Our other production"}</h2>
            <ul className="mt-4 space-y-2">
              {productionPages.filter(other => other !== page).map(other => <li key={other.slug}><Link href={productionPath(other)} className="inline-block py-1 leading-6 underline underline-offset-4">{productionCopy(other, locale).name}</Link></li>)}
              <li><Link href="/ozel-uretim" className="inline-block py-1 leading-6 underline underline-offset-4">{tr ? "Tüm özel üretim" : "All custom production"}</Link></li>
            </ul>
          </div>
        </div>
      </section>
    </main>
  );
}
