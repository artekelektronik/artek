import { headers } from "next/headers";
import { Badge } from "@artek/ui/components/badge";
import { NoAccess } from "@/components/no-access";
import { loadActor } from "@/lib/guard";
import { defaultLokasyonId, listLokasyon } from "@/lib/lokasyon";
import { can } from "@/lib/permissions";
import { formatIstanbulTime } from "@/lib/time";
import { lokasyonPurpose } from "@/lib/labels";
import { DefaultButton } from "./default-button";
import { NewLokasyon } from "./new-lokasyon";

export const metadata = { title: "Lokasyonlar | Artek" };

export default async function LokasyonPage() {
  if (!can(await loadActor(await headers()), "users.manage")) return <NoAccess />;
  const [places, preferred] = await Promise.all([listLokasyon(), defaultLokasyonId()]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex max-w-2xl flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold">Lokasyonlar</h1>
          <p className="text-muted-foreground text-sm">
            Varsayılan Lokasyon; stok çıkışı, mal kabul, transfer ve sayım formlarında ve onay bekleyen faturalarda ilk seçili gelir. Her seferinde değiştirilebilir.
          </p>
        </div>
        <NewLokasyon />
      </div>
      <ul className="flex max-w-2xl flex-col divide-y rounded-lg border">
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
            {l.id !== preferred && <DefaultButton id={l.id} name={l.name} />}
          </li>
        ))}
      </ul>
    </div>
  );
}
