"use client";

import { ChevronRight } from "lucide-react";
import { cn } from "@artek/ui/lib/utils";

// Small shared pieces of the Ürün fırsatları screen, in the app's badge tones.

export type Tone = "" | "green" | "amber";
const toneClass: Record<Tone, string> = {
  "": "bg-muted text-muted-foreground",
  green: "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-200",
  amber: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200",
};
const dotClass: Record<Tone, string> = { "": "bg-muted-foreground/60", green: "bg-green-600 dark:bg-green-400", amber: "bg-amber-500" };

export function Tag({ tone = "", className, children }: { tone?: Tone; className?: string; children: React.ReactNode }) {
  return (
    <span className={cn("inline-flex w-max max-w-full items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium", toneClass[tone], className)}>
      <i aria-hidden className={cn("size-1.5 shrink-0 rounded-full", dotClass[tone])} />
      {children}
    </span>
  );
}

export function Cap({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("text-muted-foreground text-[10.5px] font-bold tracking-[1.25px] uppercase", className)}>{children}</div>;
}

export function Well({ tone = "", className, children }: { tone?: "" | "amber"; className?: string; children: React.ReactNode }) {
  return (
    <div
      className={cn(
        "rounded-lg border px-4 py-3 text-sm",
        tone === "amber" && "border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function Hint({ warn, className, children }: { warn?: boolean; className?: string; children: React.ReactNode }) {
  return <p className={cn("text-xs", warn ? "text-amber-700 dark:text-amber-300" : "text-muted-foreground", className)}>{children}</p>;
}

export function Field({ label, children, className }: { label: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <label className={cn("flex flex-col gap-1 text-sm", className)}>
      <span className="text-muted-foreground text-xs font-medium">{label}</span>
      {children}
    </label>
  );
}

// A list-row button in a dialog: title, small line, and an icon or tag on the right.
export function Pick({ title, small, right, pressed, onClick, className }: { title: React.ReactNode; small?: React.ReactNode; right?: React.ReactNode; pressed?: boolean; onClick: () => void; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={pressed}
      className={cn(
        "hover:bg-muted/60 flex w-full items-center gap-3 rounded-lg border px-3.5 py-2.5 text-left text-sm",
        pressed && "border-green-600 bg-green-50 dark:bg-green-950/40",
        className,
      )}
    >
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="font-medium">{title}</span>
        {small && <span className="text-muted-foreground text-xs">{small}</span>}
      </span>
      {right ?? <ChevronRight className="text-muted-foreground size-4 shrink-0" />}
    </button>
  );
}

export const nativeInput = "bg-background border-input h-9 w-full rounded-md border px-3 text-sm shadow-xs focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] focus-visible:outline-none";
