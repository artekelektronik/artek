"use client";

import { useState } from "react";
import { useFieldArray, useFormContext, useWatch } from "react-hook-form";
import { Plus, X } from "lucide-react";
import { Button } from "@artek/ui/components/button";
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@artek/ui/components/form";
import { Input } from "@artek/ui/components/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@artek/ui/components/select";
import { Combobox } from "@/components/combobox";
import { unitLabels, type Unit } from "@/lib/quantity";
import { gramsToKg, kgToGrams, toNumber, type Mode } from "./options";

type WithLines = { lines: { mode: Mode; components: { productId: string; quantity: string }[] }[] };
type Option = { value: string; label: string; keywords?: string[]; unit?: Unit };

// stockKept is false while the chosen Lokasyon awaits its Açılış sayımı: a line can't leave stock that isn't kept yet.
export function ModeField({ index, isReturn, disabled, stockKept = true }: { index: number; isReturn: boolean; disabled: boolean; stockKept?: boolean }) {
  const { control } = useFormContext<WithLines>();
  return (
    <FormField
      control={control}
      name={`lines.${index}.mode`}
      render={({ field }) => (
        <FormItem>
          <FormLabel className="sr-only">Stok</FormLabel>
          <Select value={field.value} onValueChange={field.onChange} disabled={field.disabled || disabled}>
            <FormControl>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
            </FormControl>
            <SelectContent>
              <SelectItem value="stok" disabled={!stockKept}>
                {isReturn ? "Stoğa geri al" : "Stoktan düş"}
              </SelectItem>
              {!isReturn && <SelectItem value="uretim">Malzemeden üret</SelectItem>}
              <SelectItem value="yok">Stoğa dokunma</SelectItem>
            </SelectContent>
          </Select>
        </FormItem>
      )}
    />
  );
}

// The materials a built line uses; saved as the product's reçete on confirm.
export function Materials({ index, options }: { index: number; options: Option[] }) {
  const { control, formState } = useFormContext<WithLines>();
  const { fields, append, remove } = useFieldArray({ control, name: `lines.${index}.components` });
  return (
    <div className="bg-muted/40 flex flex-col gap-2 rounded-md p-3">
      <p className="text-muted-foreground text-xs">Malzemeler (üretim tüketimi olarak düşer; onaylayınca bu ürünün reçetesi olarak saklanır)</p>
      {fields.map((f, j) => (
        <MaterialRow key={f.id} index={index} j={j} options={options} onRemove={formState.disabled ? undefined : () => remove(j)} />
      ))}
      <FormField control={control} name={`lines.${index}.components`} render={() => <FormMessage />} />
      {!formState.disabled && (
        <Button type="button" variant="outline" size="sm" className="self-start" onClick={() => append({ productId: "", quantity: "" })}>
          <Plus /> Malzeme ekle
        </Button>
      )}
    </div>
  );
}

// Stock keeps a kg material (bakır tel) in kg, but it can be typed in grams; everything else is typed in its own unit (adet, metre).
function MaterialRow({ index, j, options, onRemove }: { index: number; j: number; options: Option[]; onRemove?: () => void }) {
  const { control } = useFormContext<WithLines>();
  const productId = useWatch({ control, name: `lines.${index}.components.${j}.productId` });
  const unit = options.find((o) => o.value === productId)?.unit;
  const [grams, setGrams] = useState(true);
  const [gramText, setGramText] = useState<string | null>(null); // what was typed in grams, so "12," isn't rewritten mid-typing
  const inGrams = unit === "kg" && grams;
  // Said as soon as it's typed; the schema also stops the confirm, and nothing is rounded.
  const fractionalGrams = inGrams && !!gramText?.trim() && !Number.isInteger(toNumber(gramText));
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_6rem_4.5rem_auto] items-start gap-2">
      <FormField
        control={control}
        name={`lines.${index}.components.${j}.productId`}
        render={({ field }) => (
          <FormItem>
            <FormLabel className="sr-only">Malzeme {j + 1}</FormLabel>
            <FormControl>
              <Combobox options={options} value={field.value} onChange={field.onChange} disabled={field.disabled} placeholder="Malzeme ara" className="w-full" />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={control}
        name={`lines.${index}.components.${j}.quantity`}
        render={({ field }) => (
          <FormItem>
            <FormLabel className="sr-only">Malzeme {j + 1} miktarı</FormLabel>
            <FormControl>
              {inGrams ? (
                <Input
                  {...field}
                  value={gramText ?? (field.value ? kgToGrams(field.value) : "")}
                  onChange={(e) => {
                    setGramText(e.target.value);
                    field.onChange(gramsToKg(e.target.value));
                  }}
                  inputMode="decimal"
                  placeholder="Gram"
                  className="tabular-nums"
                />
              ) : (
                <Input {...field} inputMode="decimal" placeholder="Miktar" className="tabular-nums" />
              )}
            </FormControl>
            {fractionalGrams ? <p className="text-destructive text-sm">Gramı tam sayı yazın.</p> : <FormMessage />}
          </FormItem>
        )}
      />
      {unit === "kg" ? (
        <Select
          value={grams ? "gr" : "kg"}
          onValueChange={(v) => {
            setGrams(v === "gr");
            setGramText(null);
          }}
        >
          <SelectTrigger className="w-full" aria-label={`Malzeme ${j + 1} birimi`}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="gr">gr</SelectItem>
            <SelectItem value="kg">kg</SelectItem>
          </SelectContent>
        </Select>
      ) : (
        <span className="text-muted-foreground pt-2 text-sm">{unit ? unitLabels[unit] : ""}</span>
      )}
      {onRemove && (
        <Button type="button" variant="ghost" size="icon" aria-label="Malzemeyi çıkar" onClick={onRemove}>
          <X />
        </Button>
      )}
    </div>
  );
}
