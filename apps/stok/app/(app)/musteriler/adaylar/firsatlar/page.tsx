import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { NoAccess } from "@/components/no-access";
import { UserError } from "@/lib/errors";
import { loadActor } from "@/lib/guard";
import { allWork, catalogFor, loadBoard, type Board } from "@/lib/opportunities";
import { opportunitiesEnabled } from "@/lib/opportunity-flag";
import { markets } from "@/lib/opportunity-labels";
import { can } from "@/lib/permissions";
import { OpportunityBoard } from "./board";

export const metadata = { title: "Ürün fırsatları | Artek" };

type Params = { urun?: string; grup?: string; ozel?: string; pazar?: string; firma?: string; sekme?: string };

// Satış → Adaylar → Ürün fırsatları: for one product or group, which firms to talk to and what happened with each.
export default async function OpportunitiesPage({ searchParams }: { searchParams: Promise<Params> }) {
  await connection();
  if (!opportunitiesEnabled()) notFound();
  const requestHeaders = await headers();
  const actor = await loadActor(requestHeaders);
  if (!can(actor, "crm.view") || !can(actor, "products.view")) return <NoAccess />;
  const params = await searchParams;
  const market = (markets as readonly string[]).includes(params.pazar ?? "") ? params.pazar! : "Türkiye";
  const work = params.urun
    ? { kind: "urun" as const, productId: params.urun, market }
    : params.grup
      ? { kind: "grup" as const, groupKey: params.grup, market }
      : params.ozel
        ? { kind: "ozel" as const, groupKey: params.ozel, market }
        : null;

  let board: Board | null = null;
  let problem: string | null = null;
  const [catalog, work_] = await Promise.all([
    catalogFor(requestHeaders),
    allWork(requestHeaders),
    work
      ? loadBoard(requestHeaders, work)
          .then((b) => {
            board = b;
          })
          .catch((error) => {
            if (error instanceof UserError) problem = error.message;
            else throw error;
          })
      : Promise.resolve(),
  ]).then(([catalog, all]) => [catalog, all] as const);

  return (
    <OpportunityBoard
      catalog={catalog}
      board={board}
      problem={problem}
      allWork={work_}
      market={market}
      canEdit={can(actor, "crm.edit")}
      isAdmin={actor.roles.includes("admin")}
      initialFirm={params.firma}
      initialTab={params.sekme}
    />
  );
}
