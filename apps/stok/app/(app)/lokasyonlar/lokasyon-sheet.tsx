"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@artek/ui/components/button";
import { Input } from "@artek/ui/components/input";
import { Label } from "@artek/ui/components/label";
import { toastResult } from "@/components/form-status";
import { FormSheet, SheetActions } from "@/components/form-sheet";
import { createLokasyonAction, renameLokasyonAction } from "./actions";

// Adds a Lokasyon, or renames the one given.
export function LokasyonSheet({ place, open, onOpenChange }: { place?: { id: string; name: string }; open: boolean; onOpenChange: (open: boolean) => void }) {
  const [pending, setPending] = useState(false);
  return (
    <FormSheet
      open={open}
      onOpenChange={onOpenChange}
      title={place ? `${place.name} düzenle` : "Yeni Lokasyon"}
      description={
        place
          ? "Ad her ekranda ve geçmiş kayıtlarda yeni adıyla görünür."
          : "Açılış sayımı onaylanana kadar burada stok hareketi kaydedilmez. Kimin çalışacağını Kullanıcılar'dan seçin; yöneticiler her Lokasyonu görür."
      }
    >
      <form
        className="flex min-h-full flex-col gap-4"
        action={async (formData) => {
          setPending(true);
          const result = place ? await renameLokasyonAction(place.id, formData) : await createLokasyonAction(formData);
          setPending(false);
          if (toastResult(result, place ? "Lokasyon güncellendi." : "Lokasyon eklendi; açılış sayımını Stok girişi'nden yapın.")) onOpenChange(false);
        }}
      >
        <Label className="flex-col items-stretch gap-1 font-normal">
          Ad
          <Input name="name" required autoFocus defaultValue={place?.name} placeholder="Ör. Ankara Depo" />
        </Label>
        <SheetActions>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Vazgeç
          </Button>
          <Button type="submit" disabled={pending}>
            {pending ? "Kaydediliyor…" : place ? "Kaydet" : "Ekle"}
          </Button>
        </SheetActions>
      </form>
    </FormSheet>
  );
}

export function NewLokasyon() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Plus /> Yeni Lokasyon
      </Button>
      <LokasyonSheet open={open} onOpenChange={setOpen} />
    </>
  );
}
