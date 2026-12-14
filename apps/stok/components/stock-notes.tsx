import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@artek/ui/components/alert";
import type { getDashboard } from "@/lib/dashboard";
import { displayQuantity } from "@/lib/labels";
import { unitLabels } from "@/lib/quantity";

type Dashboard = Awaited<ReturnType<typeof getDashboard>>;

// Shared by Ana sayfa and Stok · Genel bakış.
export function OpeningAlert({ lokasyon }: { lokasyon: Dashboard["lokasyon"] }) {
  const notOpened = lokasyon.filter((l) => !l.openedAt);
  if (notOpened.length === 0) return null;
  return (
    <Alert>
      <AlertTriangle />
      <AlertTitle>Açılış sayımı bekleniyor</AlertTitle>
      <AlertDescription>
        <p>{notOpened.map((l) => l.name).join(" ve ")} henüz açılmadı; açılış sayımı onaylanana kadar bu Lokasyonda stok hareketi kaydedilemez.</p>
        <Link href="/stok-girisi" className="text-foreground font-medium underline underline-offset-4">
          Stok girişine git
        </Link>
      </AlertDescription>
    </Alert>
  );
}

export function BelowMinimumList({ rows }: { rows: NonNullable<Dashboard["belowMinimum"]> }) {
  return (
    <ul className="divide-y">
      {rows.map((p) => (
        <li key={p.id} className="flex items-center justify-between gap-3 py-2 text-sm">
          <Link href={`/urunler/${p.id}`} className="min-w-0 truncate underline-offset-4 hover:underline">
            <span className="font-mono">{p.code}</span> {p.name}
          </Link>
          <span className="text-muted-foreground shrink-0 tabular-nums">
            <span className="text-destructive font-medium">{displayQuantity(p.total)}</span> / {displayQuantity(p.minLevel)} {unitLabels[p.unit]}
          </span>
        </li>
      ))}
    </ul>
  );
}
