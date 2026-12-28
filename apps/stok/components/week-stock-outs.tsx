import Link from "next/link";
import { CardLink, DashCard } from "@/components/dash-card";
import { CategoryBadge, MovementTypeBadge } from "@/components/stock-badges";
import { day, tl } from "@/lib/finance";
import { displayQuantity, formatDateTime, movementTypeLabels } from "@/lib/labels";
import { unitLabels } from "@/lib/quantity";
import { perUnitText, type getWeekStockOuts } from "@/lib/stock-out-report";

// This week's stock-outs by kind, then the newest six; values only for the Finans paneli.
export function WeekStockOuts({ week }: { week: Awaited<ReturnType<typeof getWeekStockOuts>> }) {
  return (
    <DashCard
      title="Bu hafta çıkışlar"
      description={
        <>
          {day(week.from)} pazartesiden beri {week.summary.exits.length} kayıt
          {week.summary.corrections.length > 0 && ` · düzeltme veya sayımla azalan ${week.summary.corrections.length} kayıt ayrıca`}
        </>
      }
      action={<CardLink href="/stok-cikisi">Tümü</CardLink>}
    >
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {week.summary.byType.map((t) => (
            <div key={t.type} className="rounded-lg border p-3">
              <p className="text-muted-foreground text-sm">{movementTypeLabels[t.type]}</p>
              <p className="font-medium tabular-nums">{t.count === 0 ? "0 kayıt" : perUnitText(t.units)}</p>
              {week.finance && t.type !== "fire" && (
                <p className="text-muted-foreground text-sm tabular-nums">
                  {t.count === 0 ? tl(0) : t.value === null ? "fiyat girilmemiş" : tl(t.value)}
                  {t.unpriced > 0 && t.value !== null && ` · ${t.unpriced} kayıtta fiyat yok`}
                </p>
              )}
            </div>
          ))}
        </div>
        {week.summary.exits.length === 0 ? (
          <p className="text-muted-foreground text-sm">Bu hafta stok çıkışı yok.</p>
        ) : (
          <ul className="divide-y">
            {week.summary.exits.slice(0, 6).map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                <div className="flex min-w-0 flex-col">
                  <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <Link href={`/urunler/${r.productId}`} className="truncate font-medium underline-offset-4 hover:underline">
                      {r.productName}
                    </Link>
                    <CategoryBadge category={r.productCategory} />
                    <MovementTypeBadge type={r.type} />
                  </span>
                  <span className="text-muted-foreground text-xs">
                    <span className="font-mono">{r.productCode}</span> · {r.reason} · {r.userName} · {r.lokasyonName} · {formatDateTime(r.createdAt)}
                  </span>
                </div>
                <span className="flex shrink-0 flex-col text-right tabular-nums">
                  <span>
                    {displayQuantity(r.quantity)} {unitLabels[r.unit]}
                  </span>
                  {r.value !== null && <span className="text-muted-foreground text-xs">{tl(r.value)}</span>}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </DashCard>
  );
}
