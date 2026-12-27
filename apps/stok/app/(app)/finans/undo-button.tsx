"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Button } from "@artek/ui/components/button";
import { toastResult } from "@/components/form-status";
import { reopenFinanceCardAction } from "./actions";

// "Geri al" on a money card closed today: it opens again. A payment or a goal already written stays.
export function UndoButton({ id }: { id: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <Button
      variant="link"
      size="sm"
      className="h-auto p-0 text-xs"
      disabled={pending}
      onClick={() =>
        start(async () => {
          if (toastResult(await reopenFinanceCardAction(id), "Kart geri geldi.")) router.refresh();
        })
      }
    >
      Geri al
    </Button>
  );
}
