"use client";

import { useTransition } from "react";
import { Button } from "@artek/ui/components/button";
import { toastResult } from "@/components/form-status";
import { setDefaultLokasyonAction } from "./actions";

export function DefaultButton({ id, name }: { id: string; name: string }) {
  const [pending, start] = useTransition();
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={pending}
      onClick={() => start(async () => void toastResult(await setDefaultLokasyonAction(id), `${name} varsayılan Lokasyon oldu.`))}
    >
      {pending ? "Kaydediliyor…" : "Varsayılan yap"}
    </Button>
  );
}
