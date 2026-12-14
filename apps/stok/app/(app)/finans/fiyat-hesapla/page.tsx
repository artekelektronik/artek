import { headers } from "next/headers";
import Link from "next/link";
import { connection } from "next/server";
import { Plus } from "lucide-react";
import { Button } from "@artek/ui/components/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@artek/ui/components/table";
import { NoAccess } from "@/components/no-access";
import { PanelCard, PanelShell } from "@/components/panel";
import { day } from "@/lib/finance-calc";
import { loadActor } from "@/lib/guard";
import { can } from "@/lib/permissions";
import { quoteOptions } from "@/lib/quote";
import { QuoteForm } from "./quote-form";
import { QuoteSheet } from "./quote-sheet";

export const metadata = { title: "Fiyat hesapla | Artek" };

const path = "/finans/fiyat-hesapla";

export default async function QuotePage({ searchParams }: { searchParams: Promise<{ calisma?: string }> }) {
  await connection();
  const requestHeaders = await headers();
  const actor = await loadActor(requestHeaders);
  if (!can(actor, "finance.view")) return <NoAccess />;
  const [options, { calisma }] = await Promise.all([quoteOptions(requestHeaders), searchParams]);
  const open = options.quotes.find((q) => q.id === calisma) ?? null;
  const names = new Map(options.products.map((p) => [p.id, p.name]));

  return (
    <PanelShell
      title="Fiyat hesapla"
      lede="Her iş farklıdır: malzemeleri ve süreyi o işe göre girin, kâr oranıyla oynayın, kaydedin. Kayıtlı çalışma sonradan açılıp değiştirilir ya da benzer bir iş için kopyalanır."
      actions={
        <Button asChild>
          <Link href={`${path}?calisma=yeni`} scroll={false}>
            <Plus /> Yeni hesap
          </Link>
        </Button>
      }
    >
      <PanelCard title="Kayıtlı çalışmalar" note="Açmak, değiştirmek ya da kopyalamak için satıra tıklayın.">
        {options.quotes.length === 0 ? (
          <p className="text-muted-foreground text-sm">Henüz kayıtlı çalışma yok. Yeni hesap ile başlayın.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Çalışma</TableHead>
                <TableHead>Müşteri</TableHead>
                <TableHead>Trafo</TableHead>
                <TableHead className="text-right">Adet</TableHead>
                <TableHead className="text-right">Kâr / fiyat</TableHead>
                <TableHead>Güncellendi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {options.quotes.map((q) => (
                <TableRow key={q.id}>
                  <TableCell className="font-medium">
                    <Link href={`${path}?calisma=${q.id}`} scroll={false} className="underline-offset-4 hover:underline">
                      {q.title}
                    </Link>
                  </TableCell>
                  <TableCell>{q.customer || "—"}</TableCell>
                  <TableCell className="text-muted-foreground max-w-64 truncate">{names.get(q.productId) ?? "—"}</TableCell>
                  <TableCell className="text-right tabular-nums">{q.quantity}</TableCell>
                  <TableCell className="text-right tabular-nums">{q.unitPrice ? `${q.unitPrice} TL` : q.profitPct ? `%${q.profitPct}` : "—"}</TableCell>
                  <TableCell className="tabular-nums">{day(q.updatedOn)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </PanelCard>

      {(open || calisma === "yeni") && (
        <QuoteSheet title={open?.title ?? "Yeni hesap"}>
          <QuoteForm key={open?.id ?? "yeni"} {...options} open={open} canEdit={can(actor, "finance.edit")} />
        </QuoteSheet>
      )}
    </PanelShell>
  );
}
