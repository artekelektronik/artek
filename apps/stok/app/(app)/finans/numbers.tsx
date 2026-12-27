import Link from "next/link";
import { ChartColumn, ChartNoAxesColumn, Clock, Coins, Landmark, Package, Receipt, Tag, Wallet } from "lucide-react";
import { Button } from "@artek/ui/components/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@artek/ui/components/tabs";
import { CurrencyToggle } from "@/components/currency-toggle";
import { DateRangeFilter } from "@/components/date-range-filter";
import { panelWarning } from "@/components/panel";
import { reachedFrom } from "@/components/screens";
import { StatCard } from "@/components/stat-card";
import { getStockSummary } from "@/lib/dashboard";
import { costsTrackedFrom, day, financeSummary, share, tlShort } from "@/lib/finance";
import { financeResults } from "@/lib/gross-profit";
import { salesOnlyBefore } from "@/lib/gross-profit-calc";
import { type Actor, can } from "@/lib/permissions";
import { countOldDrafts } from "@/lib/invoices";
import { kdvByMonth } from "@/lib/kdv";
import { kdvBetween } from "@/lib/kdv-calc";
import { listCollections, unInvoicedSales } from "@/lib/payments";
import { financePeriod, moneyIn, type PeriodParams } from "@/lib/period";
import { activeProducts } from "@/lib/pickers";
import { loadPrices } from "@/lib/prices";
import { missingSalePrice } from "@/lib/stock-value";
import { addMonths } from "@/lib/time";
import { ConfirmOldDrafts } from "./confirm-old-drafts";
import { CustomersTab } from "./customers-tab";
import { Highlights } from "./highlights";
import { MonthlyChart } from "./monthly-chart";
import { MonthlyTable } from "./monthly-table";

// Rakamlar: the figures the overview showed before the deck, whole, behind the "Rakamlar" button. Every figure
// follows the picked period: sales and costs in it, what was owed and in stock at its last day.
export async function Numbers({ actor, requestHeaders, params, today }: { actor: Actor; requestHeaders: Headers; params: PeriodParams & { grafik?: string }; today: string }) {
  const period = financePeriod(params, today);
  const chartOpen = params.grafik === "1";
  const thisMonth = today.slice(0, 7);
  const [s, r, unInvoiced, sales, stock, kdv, products, prices, oldDrafts, chart] = await Promise.all([
    financeSummary(requestHeaders, "finance.view"),
    financeResults(requestHeaders, period),
    unInvoicedSales(requestHeaders, period.from, period.to),
    listCollections(requestHeaders, period.to),
    getStockSummary(requestHeaders, { asOf: period.to }),
    kdvByMonth(requestHeaders),
    activeProducts(),
    loadPrices(),
    countOldDrafts(requestHeaders, `${costsTrackedFrom}-01`),
    chartOpen ? financeResults(requestHeaders, { from: `${addMonths(thisMonth, -11)}-01`, to: today, usd: period.usd }) : null,
  ]);
  const open = sales.filter((x) => x.state !== "odendi");
  const owed = open.reduce((t, x) => t + x.owed, 0);
  const vat = kdvBetween(kdv, period.from, period.to);
  const unpriced = missingSalePrice(products.map((p) => p.id), prices);
  const asOf = period.to < today ? `${day(period.to)} sonu itibarıyla` : "bugün itibarıyla";

  const money = moneyIn(period.usd);
  const months = salesOnlyBefore(r.months);
  const sum = (k: "sales" | "costedSales" | "gross" | "expenses" | "expensesWithKdv" | "net") => months.reduce((t, m) => t + m[k], 0);
  const note = period.usd ? "Her tutar kendi tarihindeki TCMB kuruyla USD’ye çevrildi." : "KDV hariç.";
  const search = `?baslangic=${period.from}&bitis=${period.to}${period.usd ? "&para=usd" : ""}`;
  const chartHref = chartOpen ? `/finans${search}&rakamlar=1` : `/finans${search}&rakamlar=1&grafik=1`;

  const overview = (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 2xl:grid-cols-4">
        <StatCard label="Satış" value={money.short(sum("sales"))} note={unInvoiced && !period.usd ? `${money.short(unInvoiced)} faturasız (proforma)` : note} icon={ChartColumn} href="/faturalar" />
        <StatCard label="Brüt kâr" value={money.short(sum("gross"))} note={`Kâr oranı ${share(sum("gross"), sum("costedSales"))}`} icon={Coins} />
        <StatCard label="Giderler" value={money.short(sum("expenses"))} note={`KDV dahil ${money.short(sum("expensesWithKdv"))}`} icon={Receipt} href="/finans/giderler" />
        <StatCard label="Net" value={money.short(sum("net"))} note="Brüt kâr − Giderler" icon={Wallet} />
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 2xl:grid-cols-4">
        <StatCard label="Bekleyen tahsilat" value={tlShort(owed)} note={`${open.length} satış, ${asOf} · KDV dahil`} icon={Clock} href={`/finans/tahsilat${search}`} />
        <StatCard label="KDV" value={tlShort(vat.payable)} note={vat.payable < 0 ? "Seçilen tarihlerde devreden" : "Seçilen tarihlerde ödenecek (tahmin)"} icon={Landmark} href="/finans/kdv" />
        <StatCard label="Stok değeri" value={tlShort(stock.overall.sale)} note={`B fiyatıyla, ${asOf} · ${stock.overall.saleCounted} / ${stock.overall.products} üründe fiyat var`} icon={Package} href="/finans/stok-degeri" />
        <StatCard label="Fiyatı eksik" value={unpriced.toLocaleString("tr-TR")} note="satış fiyatı yok ya da eksik ürün" icon={Tag} href="/urunler?fiyat=yok,satis_eksik" />
      </div>
      <nav aria-label="Raporlar" className="flex flex-wrap items-center gap-2 text-sm">
        <span className="text-muted-foreground mr-1">Raporlar:</span>
        {reachedFrom("/finans").map((x) => (
          <Link key={x.href} href={x.href} className="bg-card hover:bg-muted/40 rounded-md border px-3 py-1.5 transition-colors">
            {x.label}
          </Link>
        ))}
        <Button asChild variant={chartOpen ? "secondary" : "outline"} size="sm" className="ml-auto">
          <Link href={chartHref} scroll={false}>
            <ChartNoAxesColumn /> {chartOpen ? "Grafiği kapat" : "Aylık grafik"}
          </Link>
        </Button>
      </nav>
      {chart && <MonthlyChart months={salesOnlyBefore(chart.months)} thisMonth={thisMonth} usd={period.usd} />}
      {months.length > 0 ? (
        <>
          <Highlights split={r.split} highlights={r.highlights} search={search} />
          <MonthlyTable months={months} usd={period.usd} note={note} />
        </>
      ) : (
        <p className="text-muted-foreground">
          Bu tarihlerde onaylı satış ya da gider yok.{" "}
          <Link href="/faturalar" className="text-foreground underline underline-offset-4">
            Faturalar
          </Link>
        </p>
      )}
      {oldDrafts > 0 && can(actor, "finance.edit") && <ConfirmOldDrafts count={oldDrafts} from={costsTrackedFrom} />}
    </div>
  );

  return (
    <section className="flex flex-col gap-4 rounded-xl border p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div className="flex min-w-0 flex-col gap-1">
          <h2 className="text-base font-semibold">Rakamlar</h2>
          <p className="text-muted-foreground max-w-3xl text-sm leading-relaxed">Seçilen tarihlerdeki satış, brüt kâr, gider ve net; son gününde bekleyen tahsilat ve stok değeri. Satış onaylı faturalardan, gider Giderler’den.</p>
        </div>
        <div className="flex flex-wrap items-start gap-2">
          <DateRangeFilter fallback={period} />
          <CurrencyToggle />
          <Button asChild variant="outline" size="sm">
            <Link href="/finans" scroll={false}>
              Kapat
            </Link>
          </Button>
        </div>
      </div>
      {s.invoiceCount > 0 && panelWarning(s.gaps) && (
        <p role="status" className="max-w-3xl rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100 [&_a]:font-medium [&_a]:underline [&_a]:underline-offset-4">
          {panelWarning(s.gaps)}
        </p>
      )}
      {s.invoiceCount > 0 ? (
        <Tabs defaultValue="ozet" className="gap-4">
          <TabsList>
            <TabsTrigger value="ozet">Özet</TabsTrigger>
            <TabsTrigger value="musteriler">Müşteriler (tüm zamanlar)</TabsTrigger>
          </TabsList>
          <TabsContent value="ozet">{overview}</TabsContent>
          <TabsContent value="musteriler">
            <CustomersTab s={s} crm={can(actor, "crm.view")} />
          </TabsContent>
        </Tabs>
      ) : (
        overview
      )}
    </section>
  );
}
