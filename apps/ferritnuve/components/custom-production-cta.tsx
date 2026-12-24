import { useLocale, useTranslations } from "next-intl";
import { MessageCircle } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { QuoteForm } from "@/components/quote-form";
import { productionCopy, productionPageForGuide, productionPath } from "@/lib/production-pages";

// The quote form at the end of every guide, so a reader can ask without leaving the page, with WhatsApp first: its draft
// asks for the specification, so the first reply can be a quote.
// `guide` is the Turkish slug; a guide about one product also links to that product's own production page.
export default function CustomProductionCta({ guide, title, whatsapp }: { guide: string; title: string; whatsapp: string }) {
  const t = useTranslations("ozelUretim");
  const locale = useLocale();
  const page = productionPageForGuide(guide);
  return (
    <section id="teklif" className="mt-12 grid scroll-mt-20 overflow-hidden rounded-2xl border border-slate-200 bg-white lg:grid-cols-[0.8fr_1.2fr]" aria-labelledby="custom-production">
      <div className="bg-artek-navy p-6 text-white sm:p-8">
        <h2 id="custom-production" className="text-2xl font-semibold tracking-tight">{t("blogTitle")}</h2>
        <p className="mt-4 leading-7 text-slate-300">{t("blogText")}</p>
        <a href={whatsapp} data-cta="guide-custom" target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex h-12 items-center gap-2 rounded-full bg-artek-electric px-6 text-sm font-semibold text-white transition hover:bg-artek-violet">
          <MessageCircle className="size-4" aria-hidden /> {t("whatsappCta")}
        </a>
        <Link href={page ? productionPath(page) : "/ozel-uretim"} className="mt-4 block py-2 font-medium underline underline-offset-4">
          {page ? productionCopy(page, locale).name : t("blogLink")} →
        </Link>
      </div>
      <div className="min-w-0 p-6 sm:p-8">
        <QuoteForm subject={title} example={page && productionCopy(page, locale).example} />
      </div>
    </section>
  );
}
