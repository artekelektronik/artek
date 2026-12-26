"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@artek/ui/components/button";
import { PriceSheet, type PriceTarget } from "@/app/(app)/urunler/price-sheet";
import { FormSheet } from "@/components/form-sheet";
import { StockForm } from "@/components/stock-form";
import { recordReceiptAction } from "./actions";

// The Mal kabul sheet. Once a receipt is saved, the products that came in without prices are asked for, one after another;
// `unpriced` holds those products, and is null for anyone who can't edit Finans.
export function ReceiptForm({ variant, unpriced, children }: { variant?: "outline"; unpriced: Record<string, PriceTarget> | null; children: React.ReactNode }) {
  const [queue, setQueue] = useState<string[]>([]);
  const current = queue[0] ? unpriced?.[queue[0]] : undefined;
  const next = queue[1] ? (unpriced?.[queue[1]] ?? null) : null;

  return (
    <>
      <FormSheet
        title="Mal kabul"
        description="Kaydedilen miktarlar seçilen Lokasyonun stoğuna hemen eklenir."
        trigger={
          <Button variant={variant}>
            <Plus /> Mal kabul
          </Button>
        }
      >
        <StockForm
          action={recordReceiptAction}
          submitLabel="Mal kabulü kaydet"
          savedMessage="Mal kabul kaydedildi; stok güncellendi."
          onSaved={(formData) => {
            if (!unpriced) return;
            setQueue([...new Set(formData.getAll("productId").map(String))].filter((id) => id in unpriced));
          }}
        >
          {children}
        </StockForm>
      </FormSheet>
      {current && <PriceSheet key={current.id} row={current} next={next} onOpen={() => setQueue(queue.slice(1))} onClose={() => setQueue([])} />}
    </>
  );
}
