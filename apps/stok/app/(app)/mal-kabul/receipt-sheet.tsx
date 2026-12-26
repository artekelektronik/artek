import { headers } from "next/headers";
import { Input } from "@artek/ui/components/input";
import { Label } from "@artek/ui/components/label";
import { FormSelect } from "@/components/form-select";
import { ProductLines } from "@/components/product-lines";
import { QuickAddProduct } from "@/components/quick-add-product";
import { loadActor } from "@/lib/guard";
import { can } from "@/lib/permissions";
import { activeProducts, lokasyonFor } from "@/lib/pickers";
import { loadPrices } from "@/lib/prices";
import { listCategories } from "@/lib/products";
import { priceInfo } from "@/lib/stock-value";
import { ReceiptForm } from "./receipt-form";

// The Mal kabul form in a sheet; nothing for someone who may not receive anywhere.
export async function ReceiptSheet({ variant }: { variant?: "outline" }) {
  const requestHeaders = await headers();
  const actor = await loadActor(requestHeaders);
  const canAddProduct = can(actor, "products.manage");
  const [lokasyon, products, categories, prices] = await Promise.all([
    lokasyonFor(actor, "stock.receive"),
    activeProducts(),
    canAddProduct ? listCategories(requestHeaders) : [],
    // Prices are the Finans paneli's; only someone who can fill them in is asked to.
    can(actor, "finance.edit") ? loadPrices() : null,
  ]);
  if (lokasyon.length === 0) return null;

  const unpriced =
    prices &&
    Object.fromEntries(
      products.flatMap((p) => {
        const info = priceInfo(prices.get(p.id));
        if (info.state === "tamam") return [];
        return [[p.id, { id: p.id, name: p.name, image: null, details: [p.manufacturerCode, p.category, p.code].filter(Boolean).join(" · "), ...info }]];
      }),
    );

  return (
    <ReceiptForm variant={variant} unpriced={unpriced}>
      <div className="grid gap-4 sm:grid-cols-3">
        <Label className="flex-col items-stretch gap-1">
          Lokasyon
          <FormSelect name="lokasyonId" options={lokasyon.map((l) => ({ value: l.id, label: l.name }))} className="w-full" />
        </Label>
        <Label className="flex-col items-stretch gap-1">
          Tedarikçi
          <Input name="supplier" className="font-normal" />
        </Label>
        <Label className="flex-col items-stretch gap-1">
          Belge no (irsaliye / fatura)
          <Input name="reference" className="font-normal" />
        </Label>
      </div>
      <ProductLines products={products} actions={canAddProduct && <QuickAddProduct categories={categories} />} />
    </ReceiptForm>
  );
}
