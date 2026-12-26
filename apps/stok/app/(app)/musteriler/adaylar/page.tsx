import { headers } from "next/headers";
import Link from "next/link";
import { Handshake } from "lucide-react";
import { Button } from "@artek/ui/components/button";
import { connection } from "next/server";
import { NoAccess } from "@/components/no-access";
import { PanelShell } from "@/components/panel";
import { db } from "@/db";
import { customer } from "@/db/schema";
import { loadActor } from "@/lib/guard";
import { likelyCustomer } from "@/lib/lead-match";
import { listLeads } from "@/lib/leads";
import { opportunitiesEnabled } from "@/lib/opportunity-flag";
import { can } from "@/lib/permissions";
import { LeadsBoard, type LeadRow } from "./leads-board";

export const metadata = { title: "Adaylar | Artek" };

export default async function LeadsPage({ searchParams }: { searchParams: Promise<{ secili?: string }> }) {
  await connection();
  const actor = await loadActor(await headers());
  if (!can(actor, "crm.view")) return <NoAccess />;
  const [leads, customers] = await Promise.all([listLeads(), db.select({ id: customer.id, name: customer.name }).from(customer)]);
  const names = new Map(customers.map((c) => [c.id, c.name]));
  const rows: LeadRow[] = leads.map((l) => ({
    id: l.id,
    name: l.name,
    website: l.website,
    city: l.city,
    sector: l.sector,
    why: l.why,
    contact: l.contact,
    sources: l.sources,
    status: l.status,
    seenCount: l.seenCount,
    lastSeenAt: l.lastSeenAt.toISOString(),
    archivedAt: l.archivedAt?.toISOString() ?? null,
    archiveReason: l.archiveReason,
    siteResearch: l.siteResearch,
    deepResearch: l.deepResearch,
    customer: l.customerId ? { id: l.customerId, name: names.get(l.customerId) ?? "" } : null,
    // Unlinked ones that look like one of our Müşteriler: a person confirms.
    candidate: l.customerId ? null : likelyCustomer(l.name, customers),
  }));

  return (
    <PanelShell
      title="Adaylar"
      actions={
        opportunitiesEnabled() && (
          <Button asChild variant="outline">
            <Link href="/musteriler/adaylar/firsatlar">
              <Handshake /> Ürün fırsatları
            </Link>
          </Button>
        )
      }
      lede={
        <>
          Henüz fatura kesmediğimiz firmalar. Satış rutinlerinin bulduğu firmalar buraya düşer; aynı firma yeniden gelirse yeni kayıt açılmaz,{" "}
          <b>tekrar görüldü</b> olarak işaretlenir.
        </>
      }
    >
      <LeadsBoard rows={rows} canEdit={can(actor, "crm.edit")} initialOpen={(await searchParams).secili} />
    </PanelShell>
  );
}
