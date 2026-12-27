import { headers } from "next/headers";
import Link from "next/link";
import { connection } from "next/server";
import { Download } from "lucide-react";
import { Button } from "@artek/ui/components/button";
import { CardLink, DashCard } from "@/components/dash-card";
import { HorizontalBarChart } from "@/components/horizontal-bar-chart";
import { getDashboard, getStockSummary } from "@/lib/dashboard";
import { istanbulDate } from "@/lib/time";
import { MovementChart } from "../../movement-chart";

export const metadata = { title: "Stok grafikleri | Artek" };

// The two charts that used to sit on Stok · Genel bakış: they change little day to day, so they live one click away.
export default async function StockChartsPage() {
  await connection();
  const requestHeaders = await headers();
  const [d, s] = await Promise.all([getDashboard(requestHeaders), getStockSummary(requestHeaders, { values: false })]);
  const adet = (units: (typeof s.categories)[number]["units"], id: string) => Number(units.find((u) => u.unit === "adet")?.physical[id] ?? 0);
  const byCategory = s.categories
    .map((c) => ({ label: c.category, values: s.lokasyon.map((l) => adet(c.units, l.id)) }))
    .filter((c) => c.values.some((q) => q > 0));

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold">Stok grafikleri</h1>
        <p className="text-muted-foreground text-sm">
          Günden güne az değişen resimler; destede değil, burada.{" "}
          <Link href="/stok" className="underline underline-offset-4">
            Genel bakışa dön
          </Link>
        </p>
      </div>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <DashCard
          title="Giriş ve çıkış"
          description="Son 6 ay, aylık kayıt sayısı"
          action={
            <>
              <CardLink href="/mal-kabul">Mal kabuller</CardLink>
              <CardLink href="/stok-cikisi">Çıkışlar</CardLink>
            </>
          }
        >
          <MovementChart thisMonth={istanbulDate(new Date()).slice(0, 7)} data={d.monthly} />
        </DashCard>
        <DashCard
          title="Kategorilere göre stok"
          description="Adet, Lokasyona göre"
          action={
            <Button asChild variant="outline" size="sm">
              <a href="/stok-durumu/csv">
                <Download /> Dışa aktar
              </a>
            </Button>
          }
        >
          {byCategory.length === 0 ? <p className="text-muted-foreground text-sm">Henüz stok yok.</p> : <HorizontalBarChart series={s.lokasyon.map((l) => l.name)} rows={byCategory} unit="adet" />}
        </DashCard>
      </div>
    </div>
  );
}
