import { headers } from "next/headers";
import { Plus } from "lucide-react";
import { Button } from "@artek/ui/components/button";
import { Input } from "@artek/ui/components/input";
import { Label } from "@artek/ui/components/label";
import { FormSelect } from "@/components/form-select";
import { FormSheet } from "@/components/form-sheet";
import { ProductLines } from "@/components/product-lines";
import { StockForm } from "@/components/stock-form";
import { loadActor } from "@/lib/guard";
import { listLokasyon } from "@/lib/lokasyon";
import { activeProducts, lokasyonFor } from "@/lib/pickers";
import { sendTransferAction } from "./actions";

// The Yeni sevk form in a sheet; nothing for someone who may not send from anywhere.
export async function TransferSheet({ variant }: { variant?: "outline" }) {
  const actor = await loadActor(await headers());
  const [sources, targets, products] = await Promise.all([lokasyonFor(actor, "stock.transfer"), listLokasyon(), activeProducts()]);
  if (sources.length === 0) return null;

  return (
    <FormSheet
      title="Yeni sevk"
      description="Sevk edilen miktar kaynaktan hemen düşer ve teslim alınana kadar yolda görünür; iki Lokasyonda da sayılmaz."
      trigger={
        <Button variant={variant}>
          <Plus /> Yeni sevk
        </Button>
      }
    >
      <StockForm action={sendTransferAction} submitLabel="Sevk et" savedMessage="Sevk kaydedildi; ürünler yolda.">
        <div className="grid gap-4 sm:grid-cols-3">
          <Label className="flex-col items-stretch gap-1">
            Kaynak
            <FormSelect name="fromLokasyonId" options={sources.map((l) => ({ value: l.id, label: l.name }))} className="w-full" />
          </Label>
          <Label className="flex-col items-stretch gap-1">
            Hedef
            <FormSelect
              name="toLokasyonId"
              options={targets.map((l) => ({ value: l.id, label: l.name }))}
              defaultValue={targets.find((t) => t.id !== sources[0].id)?.id}
              className="w-full"
            />
          </Label>
          <Label className="flex-col items-stretch gap-1">
            Not (isteğe bağlı)
            <Input name="note" className="font-normal" />
          </Label>
        </div>
        <ProductLines products={products} />
      </StockForm>
    </FormSheet>
  );
}
