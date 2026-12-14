"use client";

import { useRef, useState } from "react";
import { Sparkles } from "lucide-react";
import { Button } from "@artek/ui/components/button";
import { Input } from "@artek/ui/components/input";
import { Label } from "@artek/ui/components/label";
import { toastResult } from "@/components/form-status";
import { FormSheet, SheetActions } from "@/components/form-sheet";
import { ProductImage } from "@/components/product-image";
import { savePriceAction } from "./actions";
import { suggest, TierBadge, TierLegend, tiers } from "./sale-tiers";

export type PriceTarget = {
  id: string;
  name: string;
  image: string | null;
  details: string;
  purchasePrice: string;
  purchaseCurrency: string;
  salePriceA: string;
  salePrice: string;
  salePriceC: string;
  saleCurrency: string;
};

const currencies = [
  { value: "USD", label: "USD" },
  { value: "EUR", label: "EUR" },
  { value: "TRY", label: "TL" },
];

function CurrencySelect({ name, defaultValue, label, onChange }: { name: string; defaultValue: string; label: string; onChange: (v: string) => void }) {
  return (
    <select name={name} defaultValue={defaultValue} aria-label={label} onChange={(e) => onChange(e.target.value)} className="border-input bg-background h-9 rounded-md border px-2 text-sm">
      {currencies.map((c) => (
        <option key={c.value} value={c.value}>
          {c.label}
        </option>
      ))}
    </select>
  );
}

// One product's alış and A/B/C satış fiyatı. "Kaydet ve sonraki" walks the list as it is filtered, for entering many in a row.
export function PriceSheet({ row, next, onOpen, onClose }: { row: PriceTarget; next: PriceTarget | null; onOpen: (id: string) => void; onClose: () => void }) {
  const form = useRef<HTMLFormElement>(null);
  const [pending, setPending] = useState(false);
  const [alis, setAlis] = useState(row.purchasePrice);
  const [alisPara, setAlisPara] = useState(row.purchaseCurrency);
  const [satisPara, setSatisPara] = useState(row.saleCurrency);
  // Suggestions only when alış and satış share a currency; there is no rate to convert with here.
  const hints = tiers.map((tier) => (alisPara === satisPara ? suggest(alis, tier) : ""));

  async function save(then: "close" | "next") {
    setPending(true);
    const result = await savePriceAction(row.id, new FormData(form.current!));
    setPending(false);
    if (!toastResult(result, "Fiyat kaydedildi.")) return;
    if (then === "next" && next) onOpen(next.id);
    else onClose();
  }

  function fillSuggestions() {
    tiers.forEach((tier, i) => {
      const input = form.current?.elements.namedItem(`${tier.field}:${row.id}`) as HTMLInputElement | null;
      if (input && !input.value.trim() && hints[i]) input.value = hints[i];
    });
  }

  return (
    <FormSheet open onOpenChange={(open) => !open && onClose()} title={row.name} description={row.details}>
      <form
        ref={form}
        className="flex min-h-full flex-col gap-5"
        onSubmit={(e) => {
          e.preventDefault();
          void save(next ? "next" : "close");
        }}
      >
        <ProductImage path={row.image} alt={row.name} className="size-20" />
        <section className="flex flex-col gap-2">
          <Label htmlFor="alis">Alış fiyatı</Label>
          <div className="flex gap-2">
            <Input id="alis" name={`alis:${row.id}`} defaultValue={row.purchasePrice} onChange={(e) => setAlis(e.target.value)} inputMode="decimal" autoFocus className="max-w-40" />
            <CurrencySelect name={`alisPara:${row.id}`} defaultValue={row.purchaseCurrency} label="Alış para birimi" onChange={setAlisPara} />
          </div>
        </section>
        <section className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-medium">Satış fiyatı</span>
            <CurrencySelect name={`satisPara:${row.id}`} defaultValue={row.saleCurrency} label="Satış para birimi" onChange={setSatisPara} />
          </div>
          <div className="grid gap-2 sm:grid-cols-3">
            {tiers.map((tier, i) => (
              <Label key={tier.key} className="flex-col items-stretch gap-1 font-normal">
                <span className="flex items-center gap-1.5">
                  <TierBadge tier={tier} /> {tier.name}
                </span>
                <Input
                  name={`${tier.field}:${row.id}`}
                  defaultValue={{ satisA: row.salePriceA, satis: row.salePrice, satisC: row.salePriceC }[tier.field]}
                  placeholder={hints[i]}
                  inputMode="decimal"
                  className="placeholder:text-muted-foreground/60 placeholder:italic"
                />
              </Label>
            ))}
          </div>
          {hints.some(Boolean) && (
            <Button type="button" variant="link" size="sm" className="h-auto gap-1 self-start p-0 text-xs" onClick={fillSuggestions}>
              <Sparkles className="size-3" /> Önerileri boş alanlara yaz
            </Button>
          )}
          <TierLegend />
        </section>
        <SheetActions>
          <Button type="button" variant="outline" onClick={onClose}>
            Vazgeç
          </Button>
          {next && (
            <Button type="button" variant="outline" disabled={pending} onClick={() => void save("close")}>
              Kaydet
            </Button>
          )}
          <Button type="submit" disabled={pending}>
            {pending ? "Kaydediliyor…" : next ? "Kaydet ve sonraki" : "Kaydet"}
          </Button>
        </SheetActions>
      </form>
    </FormSheet>
  );
}
