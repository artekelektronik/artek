import { headers } from "next/headers";
import { Badge } from "@artek/ui/components/badge";
import { PanelShell } from "@/components/panel";
import { NoAccess } from "@/components/no-access";
import { loadActor } from "@/lib/guard";
import { defaultLokasyonId, listLokasyon } from "@/lib/lokasyon";
import { can } from "@/lib/permissions";
import { formatIstanbulTime } from "@/lib/time";
import { lokasyonPurpose } from "@/lib/labels";
import { NewLokasyon } from "./lokasyon-sheet";
import { RowMenu } from "./row-menu";

export const metadata = { title: "Lokasyonlar | Artek" };

export default async function LokasyonPage() {
  if (!can(await loadActor(await headers()), "users.manage")) return <NoAccess />;
  const [places, preferred] = await Promise.all([listLokasyon(), defaultLokasyonId()]);

  return (
    <PanelShell
      title="Lokasyonlar"
      lede="Varsayılan Lokasyon; stok çıkışı, mal kabul, transfer ve sayım formlarında ve onay bekleyen faturalarda ilk seçili gelir. Her seferinde değiştirilebilir."
      actions={<NewLokasyon />}
    >
      <ul className="flex flex-col divide-y rounded-lg border">
        {places.map((l) => (
          <li key={l.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div className="flex min-w-0 flex-col gap-0.5">
              <div className="flex items-center gap-2">
                <span className="font-medium">{l.name}</span>
                {l.id === preferred && <Badge>Varsayılan</Badge>}
              </div>
              <span className="text-muted-foreground text-sm">
                {[lokasyonPurpose[l.name], l.openedAt ? `Açılış sayımı ${formatIstanbulTime(l.openedAt)}` : "Açılış sayımı bekleniyor"].filter(Boolean).join(" · ")}
              </span>
            </div>
            <RowMenu place={{ id: l.id, name: l.name, opened: l.openedAt !== null }} isDefault={l.id === preferred} />
          </li>
        ))}
      </ul>
    </PanelShell>
  );
}
