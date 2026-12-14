"use client";

import { useRouter } from "next/navigation";
import { FormSheet } from "@/components/form-sheet";

// The calculator, over the list of saved çalışmalar; the address says which one is open.
export function QuoteSheet({ title, children }: { title: string; children: React.ReactNode }) {
  const router = useRouter();
  return (
    <FormSheet
      wide
      open
      onOpenChange={(open) => !open && router.push("/finans/fiyat-hesapla", { scroll: false })}
      title={title}
      description="Maliyet bugünkü alış fiyatı, TCMB kuru ve saat ücretiyle hesaplanır, KDV hariç. Hiçbir şey stoktan düşmez."
    >
      {children}
    </FormSheet>
  );
}
