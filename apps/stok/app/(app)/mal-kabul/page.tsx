import { headers } from "next/headers";
import { DateRangeFilter } from "@/components/date-range-filter";
import { MovementTable } from "@/components/movement-table";
import { NoAccess } from "@/components/no-access";
import { PanelCard, PanelShell } from "@/components/panel";
import { loadActor } from "@/lib/guard";
import { listMovements } from "@/lib/ledger";
import { can } from "@/lib/permissions";
import { lokasyonFor } from "@/lib/pickers";
import { dayRange, type DateRangeParams } from "@/lib/time";
import { ReceiptSheet } from "./receipt-sheet";

export const metadata = { title: "Mal kabul | Artek" };

export default async function ReceiptPage({ searchParams }: { searchParams: Promise<DateRangeParams> }) {
  const params = await searchParams;
  const range = dayRange(params);
  const requestHeaders = await headers();
  const actor = await loadActor(requestHeaders);
  const [lokasyon, recent] = await Promise.all([
    lokasyonFor(actor, "stock.receive"),
    listMovements(requestHeaders, { type: "mal_kabul", ...range, limit: range.bounded ? undefined : 50 }),
  ]);
  if (lokasyon.length === 0) return <NoAccess />;

  return (
    <PanelShell title="Mal kabul" lede="Tedarikçiden gelen ürünler stoğa burada girer." actions={<ReceiptSheet />}>
      <PanelCard title={range.bounded ? "Mal kabuller" : "Son mal kabuller"}>
        <DateRangeFilter />
        <MovementTable key={range.key} movements={recent} canReverse={can(actor, "stock.reverse")} />
      </PanelCard>
    </PanelShell>
  );
}
