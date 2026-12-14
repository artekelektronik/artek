import { headers } from "next/headers";
import { DateRangeFilter } from "@/components/date-range-filter";
import { NoAccess } from "@/components/no-access";
import { PanelCard, PanelShell } from "@/components/panel";
import { MovementTable } from "@/components/movement-table";
import { loadActor } from "@/lib/guard";
import { listMovements } from "@/lib/ledger";
import { can } from "@/lib/permissions";
import { lokasyonFor } from "@/lib/pickers";
import { stockOutTypes } from "@/lib/stock-out-types";
import { dayRange, type DateRangeParams } from "@/lib/time";
import { movementPrices } from "@/lib/stock-out-report";
import { StockOutSheet } from "./stock-out-sheet";

export const metadata = { title: "Stok çıkışı | Artek" };

export default async function StockOutPage({ searchParams }: { searchParams: Promise<DateRangeParams> }) {
  const params = await searchParams;
  const range = dayRange(params);
  const requestHeaders = await headers();
  const actor = await loadActor(requestHeaders);
  const [lokasyon, recent] = await Promise.all([
    lokasyonFor(actor, "stock.out"),
    listMovements(requestHeaders, { types: stockOutTypes, ...range, limit: range.bounded ? undefined : 50 }),
  ]);
  if (lokasyon.length === 0) return <NoAccess />;
  const values = await movementPrices(actor, recent);

  return (
    <PanelShell
      title="Stok çıkışı"
      lede="Satış teslimatı, üretim tüketimi ve fire burada elle kaydedilir. Kullanılabilir stoktan fazlası çıkarılamaz."
      actions={<StockOutSheet />}
    >
      <PanelCard title={range.bounded ? "Çıkışlar" : "Son çıkışlar"}>
        <DateRangeFilter />
        <MovementTable key={range.key} movements={recent} canReverse={can(actor, "stock.reverse")} values={values} correctable />
      </PanelCard>
    </PanelShell>
  );
}
