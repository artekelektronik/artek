import { headers } from "next/headers";
import { Plus } from "lucide-react";
import { Button } from "@artek/ui/components/button";
import { Input } from "@artek/ui/components/input";
import { Label } from "@artek/ui/components/label";
import { FormSelect } from "@/components/form-select";
import { FormSheet } from "@/components/form-sheet";
import { ProductLines } from "@/components/product-lines";
import { QuickAddProduct } from "@/components/quick-add-product";
import { StockForm } from "@/components/stock-form";
import { loadActor } from "@/lib/guard";
import { can } from "@/lib/permissions";
import { activeProducts, lokasyonFor } from "@/lib/pickers";
import { listCategories } from "@/lib/products";
import { recordReceiptAction } from "./actions";

// The Mal kabul form in a sheet; nothing for someone who may not receive anywhere.
export async function ReceiptSheet({ variant }: { variant?: "outline" }) {
  const requestHeaders = await headers();
  const actor = await loadActor(requestHeaders);
  const canAddProduct = can(actor, "products.manage");
  const [lokasyon, products, categories] = await Promise.all([
    lokasyonFor(actor, "stock.receive"),
    activeProducts(),
    canAddProduct ? listCategories(requestHeaders) : [],
  ]);
  if (lokasyon.length === 0) return null;

  return (
    <FormSheet
      title="Mal kabul"
      description="Kaydedilen miktarlar seçilen Lokasyonun stoğuna hemen eklenir."
      trigger={
        <Button variant={variant}>
          <Plus /> Mal kabul
        </Button>
      }
    >
      <StockForm action={recordReceiptAction} submitLabel="Mal kabulü kaydet" savedMessage="Mal kabul kaydedildi; stok güncellendi.">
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
      </StockForm>
    </FormSheet>
  );
}
