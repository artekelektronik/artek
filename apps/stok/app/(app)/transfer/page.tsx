import { headers } from "next/headers";
import { listTransfers } from "@/lib/transfers";
import { TransferSheet } from "./transfer-sheet";
import { TransfersTable } from "./transfers-table";

export const metadata = { title: "Transfer | Artek" };

export default async function TransfersPage() {
  const transfers = await listTransfers(await headers());

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-semibold">Transfer</h1>
        <TransferSheet />
      </div>

      <section className="flex min-h-0 flex-1 flex-col gap-2">
        <h2 className="text-lg font-semibold">Transferler</h2>
        <TransfersTable transfers={transfers} />
      </section>
    </div>
  );
}
