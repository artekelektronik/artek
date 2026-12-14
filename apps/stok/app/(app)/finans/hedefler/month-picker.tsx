"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@artek/ui/components/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@artek/ui/components/select";
import { monthLabel } from "@/lib/finance-calc";
import { monthsOf } from "@/lib/goals-calc";
import { addMonths } from "@/lib/time";

// ?ay=YYYY-MM: the month the rings and the Kredi hint read; the arrows move a year.
export function MonthPicker({ month }: { month: string }) {
  const router = useRouter();
  return (
    <div className="flex items-center gap-1">
      <Button asChild variant="outline" size="icon" aria-label="Önceki yıl">
        <Link href={`?ay=${addMonths(month, -12)}`}>
          <ChevronLeft />
        </Link>
      </Button>
      <Select value={month} onValueChange={(ay) => router.push(`?ay=${ay}`)}>
        <SelectTrigger className="w-40" aria-label="Ay">
          {/* Radix shows the chosen item only after the list has opened once. */}
          <SelectValue>{monthLabel(month)}</SelectValue>
        </SelectTrigger>
        <SelectContent>
          {monthsOf(month.slice(0, 4)).map((m) => (
            <SelectItem key={m} value={m}>
              {monthLabel(m)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Button asChild variant="outline" size="icon" aria-label="Sonraki yıl">
        <Link href={`?ay=${addMonths(month, 12)}`}>
          <ChevronRight />
        </Link>
      </Button>
    </div>
  );
}
