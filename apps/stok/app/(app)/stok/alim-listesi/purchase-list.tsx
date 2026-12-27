"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";
import { Check, Copy, Trash2 } from "lucide-react";
import { Button } from "@artek/ui/components/button";
import { toastResult } from "@/components/form-status";
import { formatDateTime } from "@/lib/labels";
import { unitLabels, type Unit } from "@/lib/quantity";
import type { listPurchaseList } from "@/lib/stok-deck";
import { num, priceText } from "@/lib/stok-deck-calc";
import { markOrderedAction, removeListItemAction } from "../actions";

type List = Awaited<ReturnType<typeof listPurchaseList>>;

export function PurchaseList({ list }: { list: List }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const line = (r: List["open"][number]) => `${r.code} ${r.name}: ${num(Number(r.quantity))} ${unitLabels[r.unit as Unit]}${r.supplier ? ` · ${r.supplier}` : ""}`;

  function copy() {
    navigator.clipboard.writeText(list.open.map(line).join("\n")).then(
      () => toast.success("Liste kopyalandı."),
      () => toast.error("Kopyalanamadı."),
    );
  }
  const act = (work: () => Promise<Awaited<ReturnType<typeof markOrderedAction>>>, saved: string) =>
    start(async () => {
      if (toastResult(await work(), saved)) router.refresh();
    });

  return (
    <div className="flex flex-col gap-4">
      <section className="bg-card rounded-xl border p-4">
        <div className="mb-2 flex items-baseline justify-between gap-3">
          <h2 className="text-sm font-semibold">Sipariş verilecek · {list.open.length}</h2>
          {list.open.length > 0 && (
            <Button size="sm" variant="outline" onClick={copy}>
              <Copy /> Kopyala
            </Button>
          )}
        </div>
        {list.open.length === 0 ? (
          <p className="text-muted-foreground text-sm">Liste boş. Deste bitecek ürün bulunca buraya satır ekler.</p>
        ) : (
          <ul className="divide-y text-sm">
            {list.open.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 py-2">
                <span className="flex min-w-0 flex-col">
                  <Link href={`/urunler/${r.productId}`} className="font-medium underline-offset-4 hover:underline">
                    {r.name}
                  </Link>
                  <span className="text-muted-foreground text-xs">
                    <span className="font-mono">{r.code}</span>
                    {r.supplier ? ` · ${r.supplier}` : " · tedarikçi yazılı değil"}
                    {r.lastPrice ? ` · son alış ${priceText(r.lastPrice.price)} ${r.lastPrice.currency}` : ""} · {formatDateTime(r.addedAt)}
                  </span>
                </span>
                <span className="flex items-center gap-2">
                  <span className="font-medium tabular-nums">
                    {num(Number(r.quantity))} {unitLabels[r.unit as Unit]}
                  </span>
                  {list.canEdit && (
                    <>
                      <Button size="sm" variant="outline" disabled={pending} onClick={() => act(() => markOrderedAction(r.id), "Sipariş verildi olarak işaretlendi.")}>
                        <Check /> Sipariş verildi
                      </Button>
                      <Button size="sm" variant="ghost" disabled={pending} aria-label="Listeden çıkar" onClick={() => act(() => removeListItemAction(r.id), "Listeden çıkarıldı.")}>
                        <Trash2 />
                      </Button>
                    </>
                  )}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
      {list.ordered.length > 0 && (
        <section className="bg-card rounded-xl border p-4">
          <h2 className="mb-2 text-sm font-semibold">Sipariş verildi · son 30 gün</h2>
          <ul className="divide-y text-sm">
            {list.ordered.map((r) => (
              <li key={r.id} className="text-muted-foreground flex items-center justify-between gap-3 py-1.5">
                <span className="truncate">
                  {r.name} <span className="font-mono text-xs">{r.code}</span>
                </span>
                <span className="shrink-0 text-xs tabular-nums">
                  {num(Number(r.quantity))} {unitLabels[r.unit as Unit]} · {formatDateTime(r.orderedAt!)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
