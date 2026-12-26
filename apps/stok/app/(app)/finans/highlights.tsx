import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@artek/ui/components/card";
import { share, tlShort } from "@/lib/finance-calc";
import type { periodHighlights } from "@/lib/gross-profit-calc";
import type { BusinessSplit } from "@/lib/trafo-profit-calc";

type Highlights = ReturnType<typeof periodHighlights>;

// The period in a few lines: each business, the biggest sellers, buyers and Lokasyon. Amounts in TL, KDV hariç.
export function Highlights({ split, highlights, search }: { split: BusinessSplit; highlights: Highlights; search: string }) {
  const business = (label: string, b: BusinessSplit["trafo"]) =>
    b.sales
      ? `${label} ${tlShort(b.sales)}, kâr ${share(b.gross, b.costedSales)}${b.uncostedSales ? ` (${tlShort(b.uncostedSales)} satışın maliyeti bilinmiyor)` : ""}`
      : `${label} yok`;
  const list = (items: Highlights["products"]) => (items.length ? items.map((i) => `${i.label} ${tlShort(i.sales)}`).join(" · ") : "—");
  const rows = [
    { label: "İşe göre", text: `${business("Trafo (üretim)", split.trafo)} · ${business("Ticari mal", split.ticari)}`, href: `/finans/trafo${search}`, link: "Trafo kârlılığı" },
    { label: "En çok satılan", text: list(highlights.products), href: `/finans/urunler${search}`, link: "Ürün satışları" },
    { label: "En çok alan", text: list(highlights.customers) },
    { label: "Lokasyon", text: list(highlights.lokasyon) },
  ];
  return (
    <Card>
      <CardHeader>
        <CardTitle>Öne çıkanlar</CardTitle>
        <CardDescription>Seçilen tarihlerde, TL ve KDV hariç. Maliyet: trafoda kullanılan malzemeler, ticari malda alış fiyatı; işçilik ve maaşlar Giderler’dedir.</CardDescription>
      </CardHeader>
      <CardContent>
        <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-[auto_1fr]">
          {rows.map((r) => (
            <div key={r.label} className="contents">
              <dt className="text-muted-foreground">{r.label}</dt>
              <dd className="min-w-0">
                {r.text}
                {r.href && (
                  <>
                    {" "}
                    <Link href={r.href} className="text-foreground underline underline-offset-4">
                      {r.link}
                    </Link>
                  </>
                )}
              </dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  );
}
