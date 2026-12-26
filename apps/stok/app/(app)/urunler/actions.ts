"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { runAction, type ActionState } from "@/lib/action-result";
import { text } from "@/lib/form-data";
import { savePrices } from "@/lib/prices";
import type { Currency } from "@/lib/stock-value";
import { archiveProduct, createProduct, getProduct, quickAddProduct, restoreProduct, setShowOnSite, updateProduct, type ProductInput } from "@/lib/products";

function lines(value: FormDataEntryValue | null) {
  return String(value ?? "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

function productFrom(formData: FormData): ProductInput {
  const shelves: Record<string, string> = {};
  for (const [key, value] of formData) if (key.startsWith("raf:")) shelves[key.slice(4)] = String(value);
  return {
    code: text(formData, "code"),
    name: text(formData, "name"),
    category: text(formData, "category"),
    isTradeGoods: formData.has("isTradeGoods"),
    isMaterial: formData.has("isMaterial"),
    unit: text(formData, "unit") as ProductInput["unit"],
    showOnSite: formData.has("showOnSite"),
    productType: text(formData, "productType"),
    subCategory: text(formData, "subCategory"),
    manufacturer: text(formData, "manufacturer"),
    manufacturerCode: text(formData, "manufacturerCode"),
    supplier: text(formData, "supplier"),
    supplierCountry: text(formData, "supplierCountry"),
    minLevel: text(formData, "minLevel"),
    description: text(formData, "description"),
    images: formData.getAll("images").map(String).filter(Boolean),
    // "Etiket | https://…" per line
    datasheets: lines(formData.get("datasheets")).map((line) => {
      const [label, ...url] = line.split("|");
      return { label: label.trim(), url: url.join("|").trim() };
    }),
    shelves,
  };
}

// Stays on the list (no redirect).
export async function createProductAction(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const state = await runAction(async () => createProduct(await headers(), productFrom(formData)));
  if (state.error) return state;
  revalidatePath("/urunler");
  return { saved: true, message: "Ürün oluşturuldu." };
}

export async function getProductForEditAction(id: string) {
  return (await getProduct(await headers(), id)) ?? null;
}

export async function updateProductAction(id: string, _previous: ActionState, formData: FormData): Promise<ActionState> {
  const state = await runAction(async () => updateProduct(await headers(), id, productFrom(formData)));
  revalidatePath(`/urunler/${id}`);
  revalidatePath("/urunler");
  revalidatePath("/finans/stok-degeri");
  return state;
}

export async function archiveProductAction(id: string) {
  await archiveProduct(await headers(), id);
  revalidatePath(`/urunler/${id}`);
  revalidatePath("/urunler");
}

export async function restoreProductAction(id: string) {
  await restoreProduct(await headers(), id);
  revalidatePath(`/urunler/${id}`);
  revalidatePath("/urunler");
}

export async function setShowOnSiteAction(id: string, showOnSite: boolean): Promise<ActionState> {
  const state = await runAction(async () => setShowOnSite(await headers(), id, showOnSite));
  revalidatePath("/urunler");
  return state;
}

export async function quickAddProductAction(formData: FormData): Promise<ActionState & { id?: string }> {
  let id: string | undefined;
  const state = await runAction(async () => {
    ({ id } = await quickAddProduct(await headers(), {
      code: text(formData, "code"),
      name: text(formData, "name"),
      category: text(formData, "category"),
      unit: text(formData, "unit") as ProductInput["unit"],
      isMaterial: formData.has("isMaterial"),
      isTradeGoods: formData.has("isTradeGoods"),
    }));
  });
  revalidatePath("/stok-girisi");
  revalidatePath("/mal-kabul");
  revalidatePath("/faturalar");
  revalidatePath("/urunler");
  return { ...state, id };
}

// One product's prices, from the price sheet on Ürünler.
export async function savePriceAction(productId: string, formData: FormData): Promise<ActionState> {
  const field = (name: string) => text(formData, `${name}:${productId}`);
  const state = await runAction(async () =>
    savePrices(await headers(), [
      {
        productId,
        purchasePrice: field("alis"),
        purchaseCurrency: field("alisPara") as Currency,
        salePriceA: field("satisA"),
        salePrice: field("satis"),
        salePriceC: field("satisC"),
        saleCurrency: field("satisPara") as Currency,
      },
    ]),
  );
  revalidatePath("/urunler");
  revalidatePath("/finans", "layout");
  revalidatePath("/");
  revalidatePath("/stok-girisi");
  revalidatePath("/mal-kabul");
  return state;
}
