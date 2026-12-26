import { productDraftFor } from "@/lib/chat";
import { headers } from "next/headers";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@artek/ui/components/button";
import { loadActor } from "@/lib/guard";
import { below } from "@/lib/kritik-seviye";
import { listLokasyon } from "@/lib/lokasyon";
import { getOverview } from "@/lib/overview";
import { can } from "@/lib/permissions";
import { loadPrices } from "@/lib/prices";
import { listCategories, listProducts } from "@/lib/products";
import { displayPrice, priceState } from "@/lib/stock-value";
import { ProductSheet } from "./product-sheet";
import { ProductsTable, type ProductRow, type ProductStatus } from "./products-table";

export const metadata = { title: "Ürünler | Artek" };

function priceInfo(p: ReturnType<Awaited<ReturnType<typeof loadPrices>>["get"]>) {
  return {
    state: priceState(p),
    purchasePrice: displayPrice(p?.purchasePrice ?? null),
    purchaseCurrency: p?.purchaseCurrency ?? "USD",
    salePriceA: displayPrice(p?.salePriceA ?? null),
    salePrice: displayPrice(p?.salePrice ?? null),
    salePriceC: displayPrice(p?.salePriceC ?? null),
    saleCurrency: p?.saleCurrency ?? "USD",
  };
}

export default async function ProductsPage({ searchParams }: { searchParams: Promise<{ arsiv?: string; taslak?: string }> }) {
  const { arsiv, taslak } = await searchParams;
  const archived = arsiv === "1";
  const requestHeaders = await headers();
  // All products at once (stock only for active ones); the table filters and pages client-side.
  const actorLoad = loadActor(requestHeaders);
  const [actor, products, categories, overview, lokasyon, prices, draft] = await Promise.all([
    actorLoad,
    listProducts(requestHeaders, { archived }),
    listCategories(requestHeaders),
    archived ? null : getOverview(requestHeaders, {}),
    listLokasyon(),
    // Prices only for the Finans paneli, and only on active products.
    actorLoad.then((a) => (!archived && can(a, "finance.view") ? loadPrices() : null)),
    taslak ? actorLoad.then((a) => (can(a, "products.manage") ? productDraftFor(a.userId, taslak) : null)) : null,
  ]);
  const stockOf = new Map(overview?.rows.map((r) => [r.id, r]));
  // Only the Finans paneli sees prices, so only it gets the reminder.
  const noPurchasePrice = prices ? products.filter((p) => ["yok", "alis_eksik"].includes(priceState(prices.get(p.id)))).length : 0;
  const comparesMinimum = overview?.canFilterBelowMinimum ?? false;

  const rows: ProductRow[] = products.map((p) => {
    const stock = stockOf.get(p.id);
    const total = stock?.total ?? "0";
    const status: ProductStatus = archived
      ? "arsiv"
      : Number(total) <= 0
        ? "yok"
        : comparesMinimum && p.minLevel !== null && below(total, p.minLevel)
          ? "kritik"
          : "stokta";
    return {
      id: p.id,
      code: p.code,
      name: p.name,
      category: p.category,
      manufacturer: p.manufacturer,
      manufacturerCode: p.manufacturerCode,
      description: p.description,
      isTradeGoods: p.isTradeGoods,
      isMaterial: p.isMaterial,
      unit: p.unit,
      showOnSite: p.showOnSite,
      images: p.images,
      minLevel: p.minLevel,
      stock: (overview?.lokasyon ?? []).map((l) => ({
        lokasyonId: l.id,
        name: l.name,
        physical: stock?.stock[l.id]?.physical ?? "0",
        available: stock?.stock[l.id]?.available ?? "0",
      })),
      inTransit: stock?.inTransit ?? "0",
      total,
      status,
      price: prices ? priceInfo(prices.get(p.id)) : null,
    };
  });

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold">{archived ? "Arşivdeki ürünler" : "Ürünler"}</h1>
          <p className="text-muted-foreground text-sm">Stok durumu, fiyatlar, görseller ve sitede gösterilenler tek yerde.</p>
          {noPurchasePrice > 0 && (
            <p className="text-muted-foreground text-sm">
              Alış fiyatı olmayan {noPurchasePrice.toLocaleString("tr-TR")} ürün var; satışları brüt kâra katılmıyor.{" "}
              <Link href="/urunler?fiyat=yok,alis_eksik" className="text-foreground underline underline-offset-4">
                Alış fiyatlarını gir
              </Link>
            </p>
          )}
        </div>
        <div className="flex gap-2">
          <Button asChild variant="ghost">
            <Link href={archived ? "/urunler" : "/urunler?arsiv=1"}>{archived ? "Aktif ürünler" : "Arşivdekiler"}</Link>
          </Button>
          {can(actor, "products.manage") && (
            <ProductSheet
              mode="new"
              draft={draft}
              lokasyon={lokasyon}
              categories={categories}
              trigger={
                <Button>
                  <Plus /> Yeni ürün
                </Button>
              }
            />
          )}
        </div>
      </div>
      <ProductsTable
        key={arsiv ?? "aktif"}
        rows={rows}
        categories={categories}
        lokasyon={lokasyon}
        canManage={can(actor, "products.manage")}
        comparesMinimum={comparesMinimum}
        archived={archived}
        canEditPrices={!archived && can(actor, "finance.edit")}
      />
    </div>
  );
}
