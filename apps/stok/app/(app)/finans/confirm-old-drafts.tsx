"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@artek/ui/components/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@artek/ui/components/card";
import { monthLabel } from "@/lib/finance-calc";
import { confirmOldDraftsAction } from "./actions";

// The drafts from before costs were tracked, confirmed as they are in batches until none is left.
export function ConfirmOldDrafts({ count, from }: { count: number; from: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(0);
  const [error, setError] = useState<string>();

  async function run() {
    setPending(true);
    setError(undefined);
    let total = 0;
    for (;;) {
      const state = await confirmOldDraftsAction();
      if (state?.error) {
        setError(state.error);
        break;
      }
      total += state?.confirmed ?? 0;
      setDone(total);
      if (!state?.more) break;
    }
    setPending(false);
    router.refresh();
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{monthLabel(from)} öncesi {count.toLocaleString("tr-TR")} fatura onay bekliyor</CardTitle>
        <CardDescription>
          O aylar için gider ve maliyet tutulmadı; bu faturalar olduğu gibi onaylanır: alıcı Müşteri olur, satışa sayılır, stok değişmez, satırlar ürüne bağlanmaz.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap items-center gap-2 text-sm">
        {!open ? (
          <Button type="button" variant="outline" size="sm" onClick={() => setOpen(true)}>
            Hepsini onayla
          </Button>
        ) : (
          <>
            <Button type="button" size="sm" disabled={pending} onClick={run}>
              {pending ? `Onaylanıyor… ${done}` : done ? `Devam et (${done} onaylandı)` : `${count.toLocaleString("tr-TR")} faturayı onayla`}
            </Button>
            {!pending && (
              <Button type="button" variant="ghost" size="sm" onClick={() => setOpen(false)}>
                Vazgeç
              </Button>
            )}
          </>
        )}
        {error && <span className="text-destructive text-xs">{error}</span>}
      </CardContent>
    </Card>
  );
}
