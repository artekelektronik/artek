// The morning summary at the top of the Ana sayfa assistant, for the Müşteri paneli: Takipler, customers to win back,
// new Adaylar, and how fresh the invoices are.
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { assistantSuggestion, customer } from "@/db/schema";
import { openSuggestion } from "@/lib/assistant";
import { loadSalesSummary, shortName, tlShort } from "@/lib/finance";
import { listLeads } from "@/lib/leads";
import { can, type Actor } from "@/lib/permissions";
import { addDays } from "@/lib/time";
import type { BriefItem } from "./assistant-box";

const dayText = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });

export async function morningBrief(actor: Actor, today: string) {
  const weekAgo = addDays(today, -7);
  const [open, summary, leads] = await Promise.all([
    db
      .select({ forDay: assistantSuggestion.forDay, name: customer.name })
      .from(assistantSuggestion)
      .innerJoin(customer, eq(customer.id, assistantSuggestion.customerId))
      .where(openSuggestion(today))
      .orderBy(asc(assistantSuggestion.forDay)),
    loadSalesSummary({ cached: true }),
    listLeads(),
  ]);

  const late = open.filter((o) => o.forDay < today).length;
  const names = new Map(summary.customerRows.map((c) => [c.id, c.name]));
  const winBack = summary.customers.filter((c) => c.no === 1 && !summary.customerRows.find((r) => r.id === c.customerId)?.archivedAt);
  const newLeads = leads.filter((l) => !l.archivedAt && l.lastSeenAt.toISOString().slice(0, 10) >= weekAgo);

  const items: BriefItem[] = [
    {
      tone: "green",
      icon: "takip",
      text: open.length
        ? `Takipler’de ${open.length} iş var${late ? `; ${late} tanesi önceki günlerden kaldı` : ""}. İlk sırada ${shortName(open[0].name)}.`
        : "Takipler’de bekleyen iş yok.",
      href: "/musteriler/bugun",
      action: "Takipler’e git",
    },
    {
      tone: "amber",
      icon: "geri",
      text: winBack.length
        ? `${winBack.length} müşteri eskiden düzenli alıyordu ama 3 aydır sipariş vermiyor. En büyüğü ${shortName(names.get(winBack[0].customerId) ?? "")}: toplam ${tlShort(winBack[0].sales)}, son alım ${dayText(winBack[0].lastOn)}.`
        : "Geri kazanılacak müşteri görünmüyor.",
      href: "/musteriler",
      action: "Müşterilere git",
    },
    {
      tone: "sky",
      icon: "aday",
      text: newLeads.length
        ? `Bu hafta Adaylar’a ${newLeads.length} firma düştü: ${newLeads
            .slice(0, 3)
            .map((l) => l.name)
            .join(", ")}${newLeads.length > 3 ? " ve diğerleri" : ""}.`
        : "Bu hafta yeni aday gelmedi.",
      href: "/musteriler/adaylar",
      action: "Adaylara git",
    },
    {
      tone: "violet",
      icon: "fatura",
      text: `Yüklenen en son fatura ${dayText(summary.asOf)} tarihli. Rakamlar ona göre hesaplanıyor.`,
      href: can(actor, "finance.view") ? "/faturalar" : undefined,
      action: "Faturalar",
    },
  ];

  // A Takiplere ekle button already pressed shows as added after a reload: the customer's follow-up day matches it.
  return { items, followUps: Object.fromEntries(summary.customerRows.filter((c) => c.nextFollowUpOn).map((c) => [c.id, c.nextFollowUpOn!])) };
}
