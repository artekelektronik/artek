"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Button } from "@artek/ui/components/button";
import { toastResult } from "@/components/form-status";
import { addToDeckAction } from "./actions";

// "Desteye ekle": the firm's card is dealt into today's deck; the text is read and sent there, never here.
export function DeckButton({ ids, children, size = "sm", variant = "outline" }: { ids: string[]; children: React.ReactNode; size?: "sm" | "default"; variant?: "outline" | "default" }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <Button
      type="button"
      size={size}
      variant={variant}
      disabled={pending}
      onClick={() =>
        start(async () => {
          if (toastResult(await addToDeckAction(ids))) router.refresh();
        })
      }
    >
      {children}
    </Button>
  );
}
