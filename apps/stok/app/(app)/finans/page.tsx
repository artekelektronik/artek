import { headers } from "next/headers";
import Link from "next/link";
import { connection } from "next/server";
import { ChartColumn, Clock, Coins, Landmark, Package, Receipt, Tag, Wallet } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@artek/ui/components/tabs";
import { CurrencyToggle } from "@/components/currency-toggle";
import { DateRangeFilter } from "@/components/date-range-filter";
import { NoAccess } from "@/components/no-access";
import { PanelShell, panelWarning } from "@/components/panel";
import { reachedFrom } from "@/components/screens";
import { StatCard } from "@/components/stat-card";
import { getStockSummary } from "@/lib/dashboard";
import { fillRecurringExpenses } from "@/lib/expenses";
import { financeSummary, share, tlShort } from "@/lib/finance";
import { financeResults } from "@/lib/gross-profit";
import { loadActor } from "@/lib/guard";
import { kdvByMonth } from "@/lib/kdv";
import { kdvBetween } from "@/lib/kdv-calc";
import { listCollections, unInvoicedSales } from "@/lib/payments";
import { financePeriod, moneyIn, type PeriodParams } from "@/lib/period";
import { can } from "@/lib/permissions";
import { activeProducts } from "@/lib/pickers";
import { loadPrices } from "@/lib/prices";
import { missingSalePrice } from "@/lib/stock-value";
import { istanbulDate } from "@/lib/time";
import { CustomersTab } from "./customers-tab";
import { MonthResults } from "./month-results";
import { BusinessTable, MonthlyTable, UncostedLines } from "./monthly-table";

export const metadata = { title: "Finans | Artek" };

export default async function FinancePage({ searchParams }: { searchParams: Promise<PeriodParams> }) {
  await connection();
  const requestHeaders = await headers();
  const actor = await loadActor(requestHeaders);
  if (!can(actor, "finance.view")) return <NoAccess />;
  const today = istanbulDate(new Date());
  const period = financePeriod(await searchParams, today);
  await fillRecurringExpenses(today);
  const [s, r, unInvoiced, sales, stock, kdv, products, prices] = await Promise.all([
    financeSummary(requestHeaders, "finance.view"),
    financeResults(requestHeaders, period),
    unInvoicedSales(requestHeaders, period.from, period.to),
    listCollections(requestHeaders),
    getStockSummary(requestHeaders),
    kdvByMonth(requestHeaders),
    activeProducts(),
    loadPrices(),
  ]);
  const open = sales.filter((x) => x.state !== "odendi");
  const owed = open.reduce((t, x) => t + x.owed, 0);
  const vat = kdvBetween(kdv, period.from, period.to);
  const unpriced = missingSalePrice(products.map((p) => p.id), prices);

  const money = moneyIn(period.usd);
  const sum = (k: "sales" | "costedSales" | "gross" | "expenses" | "expensesWithKdv" | "net") => r.months.reduce((t, m) => t + m[k], 0);
  const note = period.usd ? "Her tutar kendi tarihindeki TCMB kuruyla USD’ye çevrildi." : "KDV hariç.";

  const overview = (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 2xl:grid-cols-4">
        <StatCard label="Satış" value={money.short(sum("sales"))} note={unInvoiced && !period.usd ? `${money.short(unInvoiced)} faturasız (proforma)` : note} icon={ChartColumn} href="/faturalar" />
        <StatCard label="Brüt kâr" value={money.short(sum("gross"))} note={`Kâr oranı ${share(sum("gross"), sum("costedSales"))}`} icon={Coins} />
        <StatCard label="Giderler" value={money.short(sum("expenses"))} note={`KDV dahil ${money.short(sum("expensesWithKdv"))}`} icon={Receipt} href="/finans/giderler" />
        <StatCard label="Net" value={money.short(sum("net"))} note="Brüt kâr − Giderler" icon={Wallet} />
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 2xl:grid-cols-4">
        <StatCard label="Bekleyen tahsilat" value={tlShort(owed)} note={`${open.length} satış, tüm zamanlar · KDV dahil`} icon={Clock} href="/finans/tahsilat" />
        <StatCard label="KDV" value={tlShort(vat.payable)} note={vat.payable < 0 ? "Seçilen tarihlerde devreden" : "Seçilen tarihlerde ödenecek (tahmin)"} icon={Landmark} href="/finans/kdv" />
        <StatCard label="Stok değeri" value={tlShort(stock.overall.sale)} note={`B fiyatıyla · ${stock.overall.saleCounted} / ${stock.overall.products} üründe fiyat var`} icon={Package} href="/finans/stok-degeri" />
        <StatCard label="Fiyatı eksik" value={unpriced.toLocaleString("tr-TR")} note="satış fiyatı yok ya da eksik ürün" icon={Tag} href="/urunler?fiyat=yok,satis_eksik" />
      </div>
      <nav aria-label="Raporlar" className="flex flex-wrap items-center gap-2 text-sm">
        <span className="text-muted-foreground mr-1">Raporlar:</span>
        {reachedFrom("/finans").map((x) => (
          <Link key={x.href} href={x.href} className="bg-card hover:bg-muted/40 rounded-md border px-3 py-1.5 transition-colors">
            {x.label}
          </Link>
        ))}
      </nav>
      {r.months.length > 0 ? (
        <>
          <BusinessTable split={r.split} usd={period.usd} search={`?baslangic=${period.from}&bitis=${period.to}`} />
          <MonthResults months={r.months} usd={period.usd} />
          <MonthlyTable months={r.months} usd={period.usd} note={note} />
        </>
      ) : (
        <p className="text-muted-foreground">
          Bu tarihlerde onaylı satış ya da gider yok.{" "}
          <Link href="/faturalar" className="text-foreground underline underline-offset-4">
            Faturalar
          </Link>
        </p>
      )}
      <UncostedLines lines={r.uncosted} />
    </div>
  );

  return (
    <PanelShell
      title="Finans"
      lede="Seçilen tarihlerdeki satış, brüt kâr, gider ve net; bekleyen tahsilat, KDV ve stok değeri. Satış onaylı faturalardan, gider Giderler’den."
      warning={s.invoiceCount > 0 ? panelWarning(s.gaps) : undefined}
      actions={
        <>
          <DateRangeFilter fallback={period} />
          <CurrencyToggle />
        </>
      }
    >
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
    </PanelShell>
  );
}
