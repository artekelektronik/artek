"use client";

import Link from "next/link";
import { CircleHelp } from "lucide-react";
import { Button } from "@artek/ui/components/button";
import { FormSheet } from "@/components/form-sheet";
import type { Explain } from "@/lib/stok-deck-calc";

// "Ne yapabilirim?" on a side box: what the box counts, why it says what it says today, and the few things that move it,
// each with one link. Every sentence is written from today's numbers, not kept as help text.
export function ExplainButton({ title, explain }: { title: string; explain: Explain }) {
  return (
    <FormSheet
      title={title}
      description="Ne yapabilirim?"
      trigger={
        <Button variant="ghost" size="sm" className="text-muted-foreground -my-1 h-7 px-2 text-xs">
          <CircleHelp className="size-3.5" /> Ne yapabilirim?
        </Button>
      }
    >
      <div className="flex flex-col gap-5 text-sm leading-relaxed">
        <p className="rounded-r-lg border-l-2 border-violet-400 bg-violet-50 px-3 py-2 text-xs text-violet-950 dark:bg-violet-950/40 dark:text-violet-100">{explain.what}</p>
        <section className="flex flex-col gap-1.5">
          <h3 className="text-xs font-semibold tracking-wide uppercase">Bugün neden böyle</h3>
          <ul className="flex flex-col gap-1">
            {explain.why.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        </section>
        <section className="flex flex-col gap-1.5">
          <h3 className="text-xs font-semibold tracking-wide uppercase">Şimdi yapabileceklerin</h3>
          {explain.actions.length === 0 ? (
            <p className="text-muted-foreground">Şu an yapılacak bir şey yok.</p>
          ) : (
            <ul className="divide-y">
              {explain.actions.map((a) => (
                <li key={a.href + a.text} className="flex items-center justify-between gap-3 py-2">
                  <span>{a.text}</span>
                  <Button asChild variant="outline" size="sm" className="shrink-0">
                    <Link href={a.href}>{a.action}</Link>
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </FormSheet>
  );
}
