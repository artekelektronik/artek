import { headers } from "next/headers";
import Link from "next/link";
import { connection } from "next/server";
import { listPurchaseList } from "@/lib/stok-deck";
import { PurchaseList } from "./purchase-list";

export const metadata = { title: "Alım listesi | Artek" };

// What the deck said to order. The order itself is placed outside (telefon, e-posta, bayi); here it is only marked.
export default async function PurchaseListPage() {
  await connection();
  const list = await listPurchaseList(await headers());
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold">Alım listesi</h1>
        <p className="text-muted-foreground text-sm">
          Desteden &quot;Alım listesine ekle&quot; ile gelen satırlar. Siparişi sen verirsin; verince &quot;Sipariş verildi&quot; de, mal gelince Mal kabul ile stoğa girer.{" "}
          <Link href="/stok" className="underline underline-offset-4">
            Genel bakışa dön
          </Link>
        </p>
      </div>
      <PurchaseList list={list} />
    </div>
  );
}
