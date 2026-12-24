import { useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { productionPageForGuide, productionPath } from "@/lib/production-pages";

// Steers readers to a custom transformer or inductor enquiry: Artek's main line of work.
// `guide` is the Turkish slug; a guide about one product goes to that product's own production page.
export default function CustomProductionCta({ guide }: { guide: string }) {
  const t = useTranslations("ozelUretim");
  const page = productionPageForGuide(guide);
  return (
    <section className="mt-12 rounded-2xl bg-artek-navy p-8 text-white sm:p-10" aria-labelledby="custom-production">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-artek-sky">{t("eyebrow")}</p>
      <h2 id="custom-production" className="mt-3 text-2xl font-semibold tracking-tight">{t("blogTitle")}</h2>
      <p className="mt-4 max-w-2xl leading-7 text-slate-300">{t("blogText")}</p>
      <Link href={page ? productionPath(page) : "/ozel-uretim"} className="mt-6 inline-flex h-12 items-center gap-2 rounded-full bg-artek-electric px-6 text-sm font-semibold text-white transition hover:bg-artek-violet">
        {t("cta")} <ArrowRight className="size-4" />
      </Link>
    </section>
  );
}
