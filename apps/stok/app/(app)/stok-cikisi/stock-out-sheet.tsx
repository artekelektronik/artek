import { headers } from "next/headers";
import { Plus } from "lucide-react";
import { Button } from "@artek/ui/components/button";
import { FormSheet } from "@/components/form-sheet";
import { StockForm } from "@/components/stock-form";
import { loadActor } from "@/lib/guard";
import { movementTypeLabels } from "@/lib/labels";
import { activeProducts, availableByLokasyon, lokasyonFor } from "@/lib/pickers";
import { stockOutTypes } from "@/lib/stock-out-types";
import { recordStockOutAction } from "./actions";
import { StockOutFields } from "./stock-out-fields";

// The Stok çıkışı form in a sheet; nothing for someone who may not issue anywhere.
export async function StockOutSheet({ variant }: { variant?: "outline" }) {
  const actor = await loadActor(await headers());
  const [lokasyon, products] = await Promise.all([lokasyonFor(actor, "stock.out"), activeProducts()]);
  if (lokasyon.length === 0) return null;
  const available = await availableByLokasyon(lokasyon.map((l) => l.id));

  return (
    <FormSheet
      title="Stok çıkışı"
      description="Kullanılabilir stoktan fazlası çıkarılamaz."
      trigger={
        <Button variant={variant}>
          <Plus /> Stok çıkışı
        </Button>
      }
    >
      <StockForm action={recordStockOutAction} submitLabel="Çıkışı kaydet" savedMessage="Stok çıkışı kaydedildi.">
        <StockOutFields
          types={stockOutTypes.map((type) => ({ value: type, label: movementTypeLabels[type] }))}
          lokasyon={lokasyon.map((l) => ({ value: l.id, label: l.name }))}
          products={products}
          availableByLokasyon={available}
        />
      </StockForm>
    </FormSheet>
  );
}
