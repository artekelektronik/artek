"use client";

import { useState, useTransition } from "react";
import { parseAsArrayOf, parseAsString, parseAsStringLiteral, useQueryState } from "nuqs";
import { Pencil, Tag, X } from "lucide-react";
import { Badge } from "@artek/ui/components/badge";
import { Button } from "@artek/ui/components/button";
import { Input } from "@artek/ui/components/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@artek/ui/components/table";
import { ProductImage } from "@/components/product-image";
import { SortBar, type SortField } from "@/components/sort-bar";
import { decodeSorts, encodeSorts, noType, priceStates, stockStates, typeOf, viewPrices, type PriceFacts } from "@/lib/price-view";
import { loadProductEditorAction } from "./actions";
import { ChoiceFilter, MultiFilter } from "./filter-menu";
import { PriceSheet } from "./price-sheet";
import { ProductEditor, type EditorData } from "./product-editor";
import { TierBadge, tiers } from "./sale-tiers";

export type PriceRow = PriceFacts & {
  id: string;
  image: string | null;
  details: string;
  stock: string;
  where: string;
  physical: Record<string, string>;
  purchasePrice: string;
  purchaseCurrency: string;
  salePriceA: string;
  salePrice: string;
  salePriceC: string;
  saleCurrency: string;
};
export type PriceLokasyon = { id: string; name: string; canCorrect: boolean };

const sortFields: SortField[] = [
  { id: "stok", label: "Stok adedi", kind: "number" },
  { id: "ad", label: "Ürün adı", kind: "text" },
  { id: "kod", label: "Kod", kind: "text" },
  { id: "kategori", label: "Kategori", kind: "text" },
  { id: "tip", label: "Tip", kind: "text" },
];
const entries = (labels: Record<string, string>) => Object.entries(labels).map(([value, label]) => ({ value, label }));
const distinct = (values: string[]) =>
  [...new Set(values)]
    .sort((a, b) => a.localeCompare(b, "tr"))
    .map((value) => ({ value, label: value }));
const list = parseAsArrayOf(parseAsString).withDefault([]);
const currencyLabel = (c: string) => (c === "TRY" ? "TL" : c);
const Price = ({ value, currency }: { value: string; currency: string }) =>
  value ? (
    <span className="tabular-nums">
      {value} <span className="text-muted-foreground text-xs">{currencyLabel(currency)}</span>
    </span>
  ) : (
    <span className="text-muted-foreground">—</span>
  );
const salePrices = (row: PriceRow) => [row.salePriceA, row.salePrice, row.salePriceC];

// Shows the prices; a price is entered in the sheet a row opens.
export function PricesTable({ rows, lokasyon, readOnly, canEditProducts }: { rows: PriceRow[]; lokasyon: PriceLokasyon[]; readOnly: boolean; canEditProducts: boolean }) {
  const [q, setQ] = useQueryState("ara", parseAsString.withDefault(""));
  // First view: what still needs a price and is actually in stock, most stock first.
  const [price, setPrice] = useQueryState("fiyat", parseAsStringLiteral(Object.keys(priceStates) as (keyof typeof priceStates)[]).withDefault("eksik"));
  const [stock, setStock] = useQueryState("stok", parseAsStringLiteral(Object.keys(stockStates) as (keyof typeof stockStates)[]).withDefault("stokta"));
  const [categories, setCategories] = useQueryState("kategori", list);
  const [types, setTypes] = useQueryState("tip", list);
  const [places, setPlaces] = useQueryState("lokasyon", list);
  const [sortText, setSortText] = useQueryState("sirala", parseAsString.withDefault("stok.azalan"));
  const sorts = decodeSorts(sortText);

  const [editing, setEditing] = useState<string | null>(null);
  const [editor, setEditor] = useState<EditorData | null>(null);
  const [opening, startOpening] = useTransition();

  const shown = viewPrices(rows, { price, stock, categories, types, lokasyon: places, q }, sorts);
  const filtered = price !== "tumu" || stock !== "tumu" || categories.length > 0 || types.length > 0 || places.length > 0 || q !== "";
  const open = rows.find((r) => r.id === editing);
  const at = shown.findIndex((r) => r.id === editing);
  const next = at >= 0 ? (shown[at + 1] ?? null) : null;
  const product = editor && rows.find((r) => r.id === editor.product.id);

  function clearFilters() {
    void setPrice("tumu");
    void setStock("tumu");
    void setCategories([]);
    void setTypes([]);
    void setPlaces([]);
    void setQ("");
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-1.5">
        <Input value={q} onChange={(e) => void setQ(e.target.value)} placeholder="Kod veya ürün adı ara" aria-label="Ürün ara" className="mr-1.5 max-w-xs font-normal" />
        <ChoiceFilter label="Fiyat" options={entries(priceStates)} value={price} onChange={(v) => void setPrice(v as keyof typeof priceStates)} />
        <ChoiceFilter label="Stok" options={entries(stockStates)} value={stock} onChange={(v) => void setStock(v as keyof typeof stockStates)} />
        <MultiFilter label="Kategori" options={distinct(rows.map((r) => r.category))} value={categories} onChange={(v) => void setCategories(v)} />
        <MultiFilter label="Tip" options={distinct(rows.map(typeOf))} value={types} onChange={(v) => void setTypes(v)} />
        <MultiFilter label="Lokasyon" options={lokasyon.map((l) => ({ value: l.id, label: l.name }))} value={places} onChange={(v) => void setPlaces(v)} />
        {filtered && (
          <Button type="button" variant="ghost" size="sm" onClick={clearFilters}>
            <X /> Filtreleri temizle
          </Button>
        )}
        <span className="text-muted-foreground ml-1 text-xs tabular-nums">
          {shown.length} / {rows.length} ürün
        </span>
      </div>
      <SortBar fields={sortFields} sorts={sorts} onChange={(next) => void setSortText(encodeSorts(next))} />
      <div className="max-h-[70vh] overflow-auto rounded-lg border [&_[data-slot=table-container]]:overflow-visible">
        <Table>
          <TableHeader className="bg-background sticky top-0 z-10">
            <TableRow>
              <TableHead>Ürün</TableHead>
              <TableHead>Kategori / tip</TableHead>
              <TableHead className="text-right">Stok</TableHead>
              <TableHead>Nerede</TableHead>
              <TableHead>Alış</TableHead>
              {tiers.map((tier) => (
                <TableHead key={tier.key}>
                  <span className="flex items-center gap-1.5">
                    <TierBadge tier={tier} className="size-5" /> {tier.name}
                  </span>
                </TableHead>
              ))}
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {shown.length === 0 && (
              <TableRow>
                <TableCell colSpan={9} className="text-muted-foreground py-8 text-center text-sm">
                  Bu filtreye uyan ürün yok.
                </TableCell>
              </TableRow>
            )}
            {shown.map((row) => (
              <TableRow key={row.id} className={readOnly ? undefined : "cursor-pointer"} onClick={() => !readOnly && setEditing(row.id)}>
                <TableCell className="min-w-64 whitespace-normal">
                  <div className="flex items-center gap-3">
                    <ProductImage path={row.image} alt={row.name} className="size-12" />
                    <div className="flex min-w-0 flex-col items-start">
                      <span className="font-medium">{row.name}</span>
                      <span className="text-muted-foreground text-xs">{row.details}</span>
                      {(!row.hasPurchase || !row.hasSale) && (
                        <Badge variant="outline" className="mt-1 border-amber-300 text-amber-700 dark:border-amber-800 dark:text-amber-300">
                          {!row.hasPurchase && !row.hasSale ? "Fiyat yok" : !row.hasPurchase ? "Alış eksik" : "Satış eksik"}
                        </Badge>
                      )}
                    </div>
                  </div>
                </TableCell>
                <TableCell className="whitespace-normal">
                  <div className="flex flex-col text-sm">
                    <span>{row.category}</span>
                    <span className="text-muted-foreground text-xs">{row.productType ?? noType}</span>
                  </div>
                </TableCell>
                <TableCell className="text-right font-medium whitespace-nowrap tabular-nums">{row.stock}</TableCell>
                <TableCell className="text-muted-foreground text-xs whitespace-normal">{row.where}</TableCell>
                <TableCell className="whitespace-nowrap">
                  <Price value={row.purchasePrice} currency={row.purchaseCurrency} />
                </TableCell>
                {salePrices(row).map((value, i) => (
                  <TableCell key={i} className="whitespace-nowrap">
                    <Price value={value} currency={row.saleCurrency} />
                  </TableCell>
                ))}
                <TableCell className="text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                  {!readOnly && (
                    <Button type="button" variant="ghost" size="sm" onClick={() => setEditing(row.id)}>
                      <Tag /> Fiyat
                    </Button>
                  )}
                  {canEditProducts && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={opening}
                      aria-label={`${row.code} ürününü düzenle`}
                      onClick={() =>
                        startOpening(async () => {
                          setEditor(await loadProductEditorAction(row.id));
                        })
                      }
                    >
                      <Pencil /> Ürün
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      {open && <PriceSheet key={open.id} row={open} next={next} onOpen={setEditing} onClose={() => setEditing(null)} />}
      {product && editor && (
        <ProductEditor data={editor} places={lokasyon.map((l) => ({ ...l, quantity: product.physical[l.id] ?? "0" }))} onClose={() => setEditor(null)} />
      )}
    </div>
  );
}
