"use client";

import { useActionState, useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@artek/ui/components/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@artek/ui/components/dialog";
import { Input } from "@artek/ui/components/input";
import { Label } from "@artek/ui/components/label";
import { toastResult } from "@/components/form-status";
import { createLokasyonAction } from "./actions";

export function NewLokasyon() {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus /> Yeni Lokasyon
        </Button>
      </DialogTrigger>
      <DialogContent>{open && <NewLokasyonForm onDone={() => setOpen(false)} />}</DialogContent>
    </Dialog>
  );
}

function NewLokasyonForm({ onDone }: { onDone: () => void }) {
  const [, action, pending] = useActionState(async (_: unknown, formData: FormData) => {
    const result = await createLokasyonAction(formData);
    if (toastResult(result, "Lokasyon eklendi; açılış sayımını Stok girişi'nden yapın.")) onDone();
    return result;
  }, undefined);
  return (
    <form action={action} className="flex flex-col gap-4">
      <DialogHeader>
        <DialogTitle>Yeni Lokasyon</DialogTitle>
        <DialogDescription>
          Açılış sayımı onaylanana kadar burada stok hareketi kaydedilmez. Kimin çalışacağını Kullanıcılar&apos;dan seçin; yöneticiler her Lokasyonu görür.
        </DialogDescription>
      </DialogHeader>
      <Label className="flex-col items-stretch gap-1 font-normal">
        Ad
        <Input name="name" required autoFocus placeholder="Ör. Ankara Depo" />
      </Label>
      <DialogFooter>
        <DialogClose asChild>
          <Button type="button" variant="outline">
            Vazgeç
          </Button>
        </DialogClose>
        <Button type="submit" disabled={pending}>
          {pending ? "Ekleniyor…" : "Ekle"}
        </Button>
      </DialogFooter>
    </form>
  );
}
