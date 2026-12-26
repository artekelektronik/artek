import { z } from "zod";
import { normFirm } from "./lead-match";
import { reportSignals } from "./opportunity-labels";
import { firmKey, hostOf, safeUrl, sameFirm, type FirmKey } from "./opportunity-text";

// Pure: reading firms into a campaign, from an artek.firsat/1 report file or from pasted "Firma | https://… | gerekçe" lines,
// and the read-only preview that says which rows may be saved. Nothing here touches the database.

export const reportSchemaName = "artek.firsat/1";
export const maxReportBytes = 512 * 1024;
export const maxRows = 100;

// One firm to be saved: the same shape whatever it came from.
export type IntakeRow = {
  line: number; // 1-based position in the file or paste, for error messages
  sourceKey: string; // stable per report line, so the same file twice adds nothing
  rank: number;
  signal: string;
  question: string;
  name: string;
  website: string | null;
  domain: string | null;
  why: string;
  links: { title: string; url: string; date?: string }[];
  contact: { phone?: string; email?: string; form?: string; linkedin?: string };
  city?: string;
  sector?: string;
  taxId?: string;
};

const optional = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => v || undefined);
const httpsUrl = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .refine((v) => safeUrl(v) !== null, { error: "Kaynak https ile başlayan herkese açık bir adres olmalı." });

const reportInput = z.object({
  schema: z.literal(reportSchemaName, { error: `schema değeri ${reportSchemaName} olmalı.` }),
  rapor: z.string().trim().min(1, { error: "Rapor adı gerekli." }).max(200),
  tarih: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, { error: "tarih ISO gün (YYYY-AA-GG) olmalı." }),
  satirlar: z
    .array(
      z.object({
        sira: z.number().int().positive({ error: "sira pozitif tam sayı olmalı." }),
        sinyal: z.string().trim().min(1).max(40),
        soru: z.string().trim().min(1, { error: "soru gerekli." }).max(600),
        aday: z.object({
          firma: z.string().trim().min(2, { error: "Firma adı gerekli." }).max(300),
          web: httpsUrl(500),
          neden: z.string().trim().min(1, { error: "neden gerekli." }).max(2000),
          sehir: optional(100),
          sektor: optional(200),
          vkn: z
            .string()
            .trim()
            .regex(/^\d{10,11}$/)
            .optional(),
          kaynaklar: z
            .array(z.object({ baslik: z.string().trim().min(1).max(300), url: httpsUrl(1000), tarih: optional(20) }))
            .min(1, { error: "Her firma için en az bir kaynak gerekli." })
            .max(20, { error: "Firma başına en fazla 20 kaynak olabilir." }),
          iletisim: z.object({ telefon: optional(100), eposta: optional(200), form: optional(500), linkedin: optional(500) }).optional(),
        }),
      }),
    )
    .min(1, { error: "Raporda satır yok." })
    .max(maxRows, { error: `En fazla ${maxRows} satır olabilir.` }),
});
export type ReportInput = z.input<typeof reportInput>;

export class ImportError extends Error {}

// Reads an artek.firsat/1 report. Rejects a wrong schema, a file over 512 KiB, more than 100 rows, a repeated or
// non-positive sira, an unknown signal and a firm with no or too many sources. Not tied to any file name, date or count.
export function parseReport(text: string): { report: string; date: string; rows: IntakeRow[] } {
  if (Buffer.byteLength(text, "utf8") > maxReportBytes) throw new ImportError("Dosya 512 KiB sınırını aşıyor.");
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    throw new ImportError("Dosya JSON olarak okunamadı.");
  }
  const parsed = reportInput.safeParse(json);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    const where = issue.path.length > 1 && issue.path[0] === "satirlar" && typeof issue.path[1] === "number" ? `${issue.path[1] + 1}. satır: ` : "";
    throw new ImportError(`${where}${issue.message}`);
  }
  const data = parsed.data;
  const seen = new Set<number>();
  const rows = data.satirlar.map((r, index): IntakeRow => {
    if (seen.has(r.sira)) throw new ImportError(`${index + 1}. satır: sira ${r.sira} tekrar ediyor.`);
    seen.add(r.sira);
    if (!(reportSignals as readonly string[]).includes(r.sinyal)) throw new ImportError(`${index + 1}. satır: bilinmeyen işaret "${r.sinyal}".`);
    const website = safeUrl(r.aday.web)!;
    const contact = Object.fromEntries(Object.entries({ phone: r.aday.iletisim?.telefon, email: r.aday.iletisim?.eposta, form: r.aday.iletisim?.form, linkedin: r.aday.iletisim?.linkedin }).filter(([, v]) => v));
    return {
      line: index + 1,
      sourceKey: `${data.rapor}#${r.sira}`,
      rank: r.sira,
      signal: r.sinyal,
      question: r.soru,
      name: r.aday.firma,
      website,
      domain: hostOf(website) || null,
      why: r.aday.neden,
      links: r.aday.kaynaklar.map((k) => ({ title: k.baslik, url: safeUrl(k.url)!, ...(k.tarih && { date: k.tarih }) })),
      contact,
      city: r.aday.sehir,
      sector: r.aday.sektor,
      taxId: r.aday.vkn,
    };
  });
  return { report: data.rapor, date: data.tarih, rows };
}

export type LineRow = { line: number; text: string } & ({ ok: true; row: IntakeRow } | { ok: false; error: string });

// Pasted lines, one firm each: "Firma | https://kaynak | Somut gerekçe". A bad line is reported with its number, never dropped silently.
export function parseLines(text: string): LineRow[] {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (!lines.length) throw new ImportError("1 ile 100 arasında dolu satır ekle.");
  if (lines.length > maxRows) throw new ImportError(`En fazla ${maxRows} satır olabilir.`);
  return lines.map((line, index) => {
    const number = index + 1;
    const parts = line.split("|").map((v) => v.trim());
    const bad = (error: string): LineRow => ({ line: number, text: line, ok: false, error });
    if (parts.length !== 3) return bad("Üç alan gerekli: Firma | HTTPS kaynak | Somut gerekçe.");
    const [name, rawUrl, why] = parts;
    if (name.length < 2 || name.length > 240 || normFirm(name).length < 2) return bad("Firma adı eksik veya çok uzun.");
    const url = safeUrl(rawUrl);
    if (!url || rawUrl.length > 1000) return bad("Kaynak https ile başlayan, herkese açık bir şirket adresi olmalı.");
    if (why.length < 6 || why.length > 1200) return bad("Gerekçe en az 6, en fazla 1200 karakter olmalı.");
    const domain = hostOf(url);
    return {
      line: number,
      text: line,
      ok: true,
      row: {
        line: number,
        sourceKey: `elle:${url}`,
        rank: 0,
        signal: "elle",
        question: "",
        name,
        website: `https://${domain}`,
        domain,
        why,
        links: [{ title: "Eklenen kaynak", url }],
        contact: {},
      },
    };
  });
}

export type KnownFirm = FirmKey & { id: string; name: string };
export type KnownLead = KnownFirm & { customerId: string | null; archived: boolean; inCampaign: boolean };

export type PreviewContext = {
  customers: KnownFirm[];
  leads: KnownLead[];
  restricted: FirmKey[];
};

export type PreviewStatus = "yeni" | "aday" | "hatali" | "tekrar" | "engelli" | "musteri" | "musteri_oldu" | "arsiv" | "mevcut" | "belirsiz";
export type PreviewRow = {
  line: number;
  text: string;
  name: string;
  domain: string | null;
  why: string;
  url: string | null;
  selectable: boolean;
  status: PreviewStatus;
  reason: string;
  leadId?: string; // the existing Aday this row would be linked to
  row?: IntakeRow;
};

export const previewReasons: Record<PreviewStatus, string> = {
  yeni: "Yeni kayıt · Kontrol et",
  aday: "Mevcut aday · Bu çalışmaya bağlanır",
  hatali: "Biçim, gerekçe veya bağlantı hatalı",
  tekrar: "Paket içinde tekrar",
  engelli: "Rakip · Bu firmaya bilgi paylaşımı kapalı",
  musteri: "Mevcut müşteri · Müşteri kartından devam et",
  musteri_oldu: "Müşteriye dönüşmüş aday",
  arsiv: "Arşivli aday",
  mevcut: "Bu çalışmada zaten var",
  belirsiz: "İsim ve siteyi doğrula",
};

// Decides each row without writing anything. Only "yeni" and "aday" rows can be picked; a blocked firm is never selectable.
export function previewIntake(rows: (IntakeRow | LineRow)[], ctx: PreviewContext): PreviewRow[] {
  const seen: FirmKey[] = [];
  const out: PreviewRow[] = [];
  for (const item of rows) {
    const line = "ok" in item ? item : null;
    if (line && !line.ok) {
      out.push({ line: line.line, text: line.text, name: line.text.split("|")[0]?.trim() ?? "", domain: null, why: "", url: null, selectable: false, status: "hatali", reason: line.error });
      continue;
    }
    const row = line ? (line as Extract<LineRow, { ok: true }>).row : (item as IntakeRow);
    const key = firmKey(row.name, row.website);
    const base = { line: row.line, text: line?.text ?? row.name, name: row.name, domain: row.domain, why: row.why, url: row.links[0]?.url ?? null, row };
    const decide = (status: PreviewStatus, extra: Partial<PreviewRow> = {}) =>
      out.push({ ...base, selectable: status === "yeni" || status === "aday", status, reason: previewReasons[status], ...extra });
    if (ctx.restricted.some((r) => sameFirm(key, r))) {
      decide("engelli");
      continue;
    }
    if (seen.some((s) => sameFirm(key, s))) {
      decide("tekrar");
      continue;
    }
    seen.push(key);
    const customer = ctx.customers.find((c) => c.normName === key.normName || (c.domain && key.domain && c.domain === key.domain));
    if (customer) {
      decide("musteri", { reason: `${previewReasons.musteri}: ${customer.name}` });
      continue;
    }
    const byName = ctx.leads.find((l) => l.normName === key.normName);
    const byDomain = key.domain ? ctx.leads.find((l) => l.domain === key.domain) : undefined;
    const lead = byName ?? byDomain;
    if (!lead) {
      decide("yeni");
      continue;
    }
    // The same name with another site, or the same site under another name: a person decides, nothing is merged.
    if ((byName && byDomain && byName.id !== byDomain.id) || (byName && byName.domain && key.domain && byName.domain !== key.domain) || (!byName && byDomain)) {
      decide("belirsiz", { leadId: lead.id, reason: `${previewReasons.belirsiz}: ${lead.name}` });
      continue;
    }
    if (lead.customerId) decide("musteri_oldu", { leadId: lead.id });
    else if (lead.archived) decide("arsiv", { leadId: lead.id });
    else if (lead.inCampaign) decide("mevcut", { leadId: lead.id });
    else decide("aday", { leadId: lead.id, reason: `${previewReasons.aday}: ${lead.name}` });
  }
  return out;
}

export const previewCounts = (rows: PreviewRow[]) => ({
  selectable: rows.filter((r) => r.selectable).length,
  skipped: rows.filter((r) => !r.selectable).length,
  sources: rows.reduce((n, r) => n + (r.row?.links.length ?? 0), 0),
});
