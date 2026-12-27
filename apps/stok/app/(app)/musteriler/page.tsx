import { headers } from "next/headers";
import { connection } from "next/server";
import { NoAccess } from "@/components/no-access";
import { PanelShell } from "@/components/panel";
import { formerNames } from "@/lib/customer-changes";
import { getCustomerMemory } from "@/lib/customer-memory";
import { dayText } from "@/lib/customer-memory-calc";
import { financeSummary, monthLabel, shortName } from "@/lib/finance";
import { loadActor } from "@/lib/guard";
import { can } from "@/lib/permissions";
import { ContactImportButton } from "./contact-import-button";
import { NewCustomer } from "./new-customer";
import { ArchivedCustomers } from "./archived-customers";
import type { CrmRow } from "./crm-board";
import { DeckButton } from "./deck-button";
import { StoryBoard, type StoryRow } from "./story-board";

export const metadata = { title: "Müşteriler | Artek" };

// Müşteriler as a memory: five states told as stories, one question a day, the firms that came back this month.
// The old table lives on as "Liste" (ADR-0013).
export default async function CustomersPage({ searchParams }: { searchParams: Promise<{ secili?: string }> }) {
  await connection();
  const requestHeaders = await headers();
  const actor = await loadActor(requestHeaders);
  if (!can(actor, "crm.view")) return <NoAccess />;
  const [s, m, { secili }, oldNames] = await Promise.all([financeSummary(requestHeaders, "crm.view"), getCustomerMemory(requestHeaders), searchParams, formerNames()]);
  const byId = new Map(s.customerRows.map((c) => [c.id, c]));
  const memory = new Map(m.rows.map((r) => [r.id, r]));

  const archived = s.customerRows.filter((c) => c.archivedAt);
  // Müşteriler added by hand have no invoices yet; they get empty purchase figures.
  const withInvoices = new Set(s.customers.map((stats) => stats.customerId));
  const noInvoices = s.customerRows
    .filter((c) => !c.archivedAt && !withInvoices.has(c.id))
    .map((c) => ({
      customerId: c.id,
      sales: 0,
      invoices: 0,
      orderDays: 0,
      firstOn: "",
      lastOn: "",
      groups: [] as string[],
      topProduct: "",
      no: 5 as const,
      talk: "Henüz faturası yok; elle eklendi. İlk görüşmede ihtiyacını ve hangi ürünleri kullandığını sor.",
    }));
  const rows: StoryRow[] = [...s.customers, ...noInvoices]
    .filter((stats) => !byId.get(stats.customerId)?.archivedAt)
    .map((stats) => {
      const c = byId.get(stats.customerId)!;
      const r = memory.get(c.id)!;
      const row: CrmRow = {
        id: c.id,
        name: c.name,
        formerNames: oldNames.get(c.id) ?? [],
        short: shortName(c.name),
        city: c.city,
        district: c.district,
        isPerson: c.taxIdType === "TCKN",
        sales: stats.sales,
        invoices: stats.invoices,
        orderDays: stats.orderDays,
        firstOn: stats.firstOn,
        lastOn: stats.lastOn,
        groups: stats.groups,
        topProduct: stats.topProduct,
        no: stats.no,
        talk: stats.talk,
        phone: c.phone,
        email: c.email,
        website: c.website,
        about: c.about,
        contactSource: c.contactSource,
        status: c.status,
        nextFollowUpOn: c.nextFollowUpOn,
        followUpChannel: c.followUpChannel,
        emailOptOut: Boolean(c.emailOptOutAt),
      };
      return { ...row, hal: r.hal, story: r.story, reason: r.state.reason, idle: r.state.idle, gaps: r.gaps };
    });

  const side = (
    <>
      <Side title="Bu ay" note="gerçek sonuç">
        <div className="text-2xl font-semibold tracking-tight tabular-nums">
          {m.month.returned.length} firma geri döndü
        </div>
        <p className="text-muted-foreground text-xs">
          {m.month.returned.length
            ? m.month.returned.map((r) => `${r.name} (${r.idle} gün yoktu, ${dayText(r.on)})`).join(", ")
            : `${monthLabel(m.month.label)} içinde soğumuşken yeniden alan firma yok. Soğuyan bir firma desteden sonra alırsa burada sayılır.`}
        </p>
        <div className="mt-3 border-t pt-3">
          <div className="text-2xl font-semibold tracking-tight tabular-nums">{m.month.first.length} ilk sipariş</div>
          <p className="text-muted-foreground text-xs">
            {m.month.first.length ? m.month.first.map((r) => `${r.name} · ${dayText(r.on)}`).join(", ") : "İlk faturasını bu ay kesen firma yok."}
          </p>
        </div>
      </Side>

      <Side title="Hafıza doluyor" note="tanıdığımız firma">
        <div className="text-2xl font-semibold tracking-tight tabular-nums">
          {m.memory.known} / {m.memory.total}
        </div>
        <div className="bg-muted my-2 h-1.5 overflow-hidden rounded-full">
          <div className="h-full rounded-full bg-green-500" style={{ width: `${m.memory.total ? Math.round((m.memory.known / m.memory.total) * 100) : 0}%` }} />
        </div>
        <p className="text-muted-foreground text-xs">
          Muhatabı, ne ürettiği ve son konuşması yazılı firma.
          {m.memory.missing.length > 0 && (
            <>
              {" "}
              En çok eksik:{" "}
              {m.memory.missing
                .toSorted((a, b) => b.count - a.count)
                .slice(0, 1)
                .map((x) => `${x.key === "muhatap" ? "muhatap" : x.key === "uretim" ? "ne üretiyor" : "son konuşma"} (${x.count} firma)`)}
              .
            </>
          )}{" "}
          Cevapsız sorular Cuma sabahı e-postayla gider.
        </p>
      </Side>

      <Side title="Soğuyanlar neden bıraktı" note={`${m.left.count} firma`}>
        {m.left.count === 0 ? (
          <p className="text-muted-foreground text-sm">Soğuyan firma yok.</p>
        ) : (
          <ul className="divide-y text-sm">
            {m.left.reasons.map((r) => (
              <li key={r.reason} className="flex justify-between gap-3 py-1.5">
                <span>{r.reason}</span>
                <span className={r.reason === "Bilinmiyor" ? "text-amber-600 dark:text-amber-400" : "text-muted-foreground"}>
                  {r.count}
                  {r.reason === "Bilinmiyor" ? " · kartta sor" : ""}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Side>

      <section className="bg-muted/40 rounded-xl border p-4 text-xs leading-relaxed">
        <b>&ldquo;Düzenli&rdquo; ve &ldquo;soğuyor&rdquo; neye göre?</b> Faturalardan, her gün yeniden:
        <ul className="mt-1 flex list-disc flex-col gap-1 pl-4">
          <li>
            <b>Düzenli:</b> en az 3 ayrı günde sipariş vermiş firma. Siparişler arası ortalama süre onun ritmidir; 40 gün, 4 ay ya da yılda bir fark etmez.
          </li>
          <li>
            <b>Soğuyor:</b> düzenli bir firmanın son alımından bu yana ritminin 1,5 katı geçti. Yılda bir alan 18 ay geçmeden soğumaz; ayda bir alan 7 haftada soğur.
          </li>
          <li>
            <b>Bir-iki kez aldı:</b> ritmi yok, bu yüzden &ldquo;soğuyor&rdquo; denmez. 6 ay sonra tek bir soru: işine yaradı mı?
          </li>
          <li>
            <b>Tekrar aranmalı:</b> takip günü gelmiş ya da bugün destede kartı var.
          </li>
        </ul>
      </section>
    </>
  );

  return (
    <PanelShell
      title="Müşteriler"
      lede={m.lede}
      actions={
        can(actor, "crm.edit") && (
          <>
            {rows.length > 0 && <ContactImportButton />}
            <NewCustomer />
          </>
        )
      }
    >
      {m.suggestion && m.canEdit && (
        <section className="flex flex-col gap-3 rounded-xl border border-sky-200 bg-sky-50 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-sky-900 dark:bg-sky-950/40">
          <div className="text-sm">
            <div className="mb-0.5 text-xs font-medium text-sky-900 dark:text-sky-200">Bugün için tek öneri</div>
            Soğuyan {m.suggestion.coolingCount} firmadan {m.suggestion.firms.length}&apos;i aynı ürünü alıyordu: <b>{m.suggestion.product}</b> ({m.suggestion.firms.map((f) => f.name).join(", ")}). Hepsine stok ve fiyatla kısa bir hatırlatma
            yazılabilir; metinler destede hazır olur. <span className="text-muted-foreground">Buradan hiçbir şey gitmez, destede onaylarsın.</span>
          </div>
          <DeckButton ids={m.suggestion.firms.map((f) => f.id)} size="default" variant="default">
            {m.suggestion.firms.length} kartı desteye ekle
          </DeckButton>
        </section>
      )}
      {rows.length === 0 ? (
        <p className="text-muted-foreground">Henüz müşteri yok; faturalar yüklenince burada listelenir.</p>
      ) : (
        <StoryBoard rows={rows} canEdit={m.canEdit} today={m.today} question={m.canEdit ? m.question : null} initialSelected={secili && byId.has(secili) ? secili : undefined} side={side} />
      )}
      {archived.length > 0 && (
        <ArchivedCustomers
          rows={archived.map((c) => ({ id: c.id, name: c.name, reason: c.archiveReason, at: c.archivedAt!.toISOString() }))}
          canEdit={can(actor, "crm.edit")}
        />
      )}
      <p className="text-muted-foreground text-xs">
        Telefon, e-posta ve web adresleri firmaların kendi sitelerinden veya resmi rehberlerden alındı; kaynağı seçili müşteri kartında. Şahıs
        firmalarının bilgileri araştırılmadı. Tutarlar Finans yetkisine bağlı; hiçbir şey sen onaylamadan gitmez.
      </p>
    </PanelShell>
  );
}

function Side({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <section className="bg-card flex flex-col gap-1 rounded-xl border p-4">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-sm font-semibold">{title}</h2>
        {note && <span className="text-muted-foreground text-xs">{note}</span>}
      </div>
      {children}
    </section>
  );
}
