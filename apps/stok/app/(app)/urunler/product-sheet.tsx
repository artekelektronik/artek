"use client";

import { useEffect, useState } from "react";
import { Skeleton } from "@artek/ui/components/skeleton";
import { FormSheet } from "@/components/form-sheet";
import { createProductAction, getProductForEditAction, updateProductAction } from "./actions";
import { emptyProduct, ProductForm, type ProductFormValues } from "./product-form";
import type { ProductDraft } from "@/db/schema";

export type ProductFocus = "supplier" | "minLevel";

// Without a trigger, pass open/onOpenChange; `focus` puts the cursor on that field once the product is loaded.
type Props = {
  trigger?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  lokasyon: { id: string; name: string }[];
  categories: string[];
  readOnly?: boolean;
} & ({ mode: "new"; draft?: ProductDraft | null } | { mode: "edit"; id: string; name: string; product?: ProductFormValues; focus?: ProductFocus });

export function ProductSheet(props: Props) {
  return props.mode === "new" ? (
    // A draft from the Ana sayfa assistant opens the sheet filled in; the person checks it and creates the Ürün.
    <FormSheet trigger={props.trigger} defaultOpen={Boolean(props.draft)} title="Yeni ürün" description="Kod, ad ve kategori yeterli; diğer bilgileri sonra da tamamlayabilirsiniz.">
      <ProductForm action={createProductAction} product={props.draft ? { ...emptyProduct, ...props.draft } : undefined} lokasyon={props.lokasyon} categories={props.categories} submitLabel="Ürünü oluştur" />
    </FormSheet>
  ) : (
    <FormSheet trigger={props.trigger} open={props.open} onOpenChange={props.onOpenChange} title={props.name} description={props.readOnly ? "Ürün bilgileri" : "Kaydedince liste güncellenir."}>
      <EditBody {...props} />
    </FormSheet>
  );
}

// Omit `product` to load it when the sheet opens.
function EditBody({ id, product: given, lokasyon, categories, readOnly, focus }: Extract<Props, { mode: "edit" }>) {
  const [product, setProduct] = useState<ProductFormValues | null | undefined>(given);

  useEffect(() => {
    if (given) return;
    let current = true;
    void getProductForEditAction(id).then((found) => current && setProduct(found));
    return () => {
      current = false;
    };
  }, [id, given]);

  if (product === undefined) return <FormSkeleton />;
  if (product === null) return <p className="text-muted-foreground text-sm">Ürün bulunamadı.</p>;
  return (
    <ProductForm
      action={updateProductAction.bind(null, id)}
      product={product}
      lokasyon={lokasyon}
      categories={categories}
      readOnly={readOnly}
      focus={focus}
      submitLabel="Kaydet"
    />
  );
}

function FormSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {Array.from({ length: 8 }, (_, i) => (
        <Skeleton key={i} className="h-14" />
      ))}
    </div>
  );
}
