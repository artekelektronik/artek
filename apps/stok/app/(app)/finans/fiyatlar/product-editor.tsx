"use client";

import { FormSheet } from "@/components/form-sheet";
import { EditStock } from "@/components/edit-stock";
import { displayQuantity } from "@/lib/labels";
import { updateProductAction } from "../../urunler/actions";
import { ProductForm } from "../../urunler/product-form";
import type { loadProductEditorAction } from "./actions";

export type EditorData = NonNullable<Awaited<ReturnType<typeof loadProductEditorAction>>>;
export type StockPlace = { id: string; name: string; canCorrect: boolean; quantity: string };

// Opens over the price table without leaving it.
export function ProductEditor({ data, places, onClose }: { data: EditorData; places: StockPlace[]; onClose: () => void }) {
  const { product } = data;
  return (
    <FormSheet open onOpenChange={(open) => !open && onClose()} title={product.name}>
      <div className="flex flex-col gap-4">
        <section className="flex flex-col gap-1 text-sm">
          <h3 className="text-lg font-semibold">Stok</h3>
          {places.map((p) => (
            <div key={p.id} className="flex items-center justify-between gap-3 border-b py-1 tabular-nums last:border-0">
              <span>{p.name}</span>
              <span className="flex items-center gap-2">
                {p.canCorrect && <EditStock productId={product.id} lokasyonId={p.id} label={`${product.code} ${p.name}`} current={p.quantity} />}
                {displayQuantity(p.quantity)}
              </span>
            </div>
          ))}
        </section>
        <ProductForm action={updateProductAction.bind(null, product.id)} product={product} lokasyon={data.lokasyon} categories={data.categories} submitLabel="Kaydet" />
      </div>
    </FormSheet>
  );
}
