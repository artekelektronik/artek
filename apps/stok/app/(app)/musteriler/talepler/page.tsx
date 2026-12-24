import { headers } from "next/headers";
import { connection } from "next/server";
import { NoAccess } from "@/components/no-access";
import { PanelShell } from "@/components/panel";
import { loadActor } from "@/lib/guard";
import { can } from "@/lib/permissions";
import { istanbulMonth, monthSummary } from "@/lib/request-source";
import { listRequests } from "@/lib/requests";
import { formatIstanbulTime } from "@/lib/time";
import { RequestsBoard } from "./requests-board";

export const metadata = { title: "Talepler | Artek" };

export default async function RequestsPage() {
  await connection();
  const actor = await loadActor(await headers());
  if (!can(actor, "crm.view")) return <NoAccess />;
  const raw = await listRequests();
  const thisMonth = istanbulMonth(new Date());
  const lastMonth = istanbulMonth(new Date(new Date().setUTCDate(0)));
  const months = [thisMonth, lastMonth].map((month) => ({ month, ...monthSummary(raw, month) }));
  const rows = raw.map((r) => ({
    ...r,
    createdAt: formatIstanbulTime(r.createdAt),
    statusAt: r.statusAt ? formatIstanbulTime(r.statusAt) : null,
  }));
  return (
    <PanelShell title="Talepler" lede={"Siteden, telefondan, WhatsApp'tan ve e-postadan gelen teklif talepleri. Site formundan gelenler kendiliğinden düşer ve e-posta olarak da gelir; diğerlerini siz ekleyin, hepsine “Bize nereden ulaştınız?” diye sorup işaretleyin."}>
      <RequestsBoard rows={rows} canEdit={can(actor, "crm.edit")} months={months} />
    </PanelShell>
  );
}
