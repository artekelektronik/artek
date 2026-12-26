import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, test } from "node:test";
import { normFirm } from "./lead-match";
import { ImportError, parseLines, parseReport, previewCounts, previewIntake, type PreviewContext } from "./opportunity-import";

// A small report in the artek.firsat/1 shape, made-up firms only. The real test file is read when OPPORTUNITY_REPORT names it.
const sample = (overrides: Record<string, unknown> = {}) =>
  JSON.stringify({
    schema: "artek.firsat/1",
    rapor: "TEST · Deneme",
    tarih: "2026-12-24",
    satirlar: [
      { sira: 1, sinyal: "fazla_stok", soru: "Alım yapıyor musunuz?", aday: { firma: "Örnek Elektronik 01", web: "https://firma001.example", neden: "Fazla stok değerlendiriyor.", kaynaklar: [{ baslik: "Katalog", url: "https://firma001.example/k" }], iletisim: { eposta: "satis@firma001.example" } } },
      { sira: 2, sinyal: "ayni_kod", soru: "Kod planı var mı?", aday: { firma: "Örnek Otomasyon 02", web: "https://www.firma002.example/", neden: "Katalogda IH-0342-H var.", kaynaklar: [{ baslik: "Katalog", url: "https://firma002.example/k" }, { baslik: "İletişim", url: "https://firma002.example/i" }] } },
    ],
    ...overrides,
  });

describe("artek.firsat/1 report", () => {
  test("a valid report becomes rows with stable keys, hosts and links", () => {
    const { report, date, rows } = parseReport(sample());
    assert.equal(report, "TEST · Deneme");
    assert.equal(date, "2026-12-24");
    assert.equal(rows.length, 2);
    assert.equal(rows[0].sourceKey, "TEST · Deneme#1");
    assert.equal(rows[1].domain, "firma002.example");
    assert.equal(rows[1].links.length, 2);
    assert.deepEqual(rows[0].contact, { email: "satis@firma001.example" });
  });
  test("wrong schema, repeated sira, unknown signal, missing sources and bad links are refused with the line", () => {
    assert.throws(() => parseReport(sample({ schema: "artek.firsat/2" })), ImportError);
    const rows = JSON.parse(sample()).satirlar;
    assert.throws(() => parseReport(JSON.stringify({ ...JSON.parse(sample()), satirlar: [rows[0], { ...rows[1], sira: 1 }] })), /2\. satır: sira 1 tekrar/);
    assert.throws(() => parseReport(JSON.stringify({ ...JSON.parse(sample()), satirlar: [{ ...rows[0], sinyal: "bilinmez" }] })), /bilinmeyen işaret/);
    assert.throws(() => parseReport(JSON.stringify({ ...JSON.parse(sample()), satirlar: [{ ...rows[0], aday: { ...rows[0].aday, kaynaklar: [] } }] })), /1\. satır/);
    assert.throws(() => parseReport(JSON.stringify({ ...JSON.parse(sample()), satirlar: [{ ...rows[0], aday: { ...rows[0].aday, web: "http://firma001.example" } }] })), /https/);
    assert.throws(() => parseReport(sample({ tarih: "24.12.2026" })), /ISO/);
    assert.throws(() => parseReport("not json"), ImportError);
    assert.throws(() => parseReport(JSON.stringify({ ...JSON.parse(sample()), satirlar: Array.from({ length: 101 }, (_, i) => ({ ...rows[0], sira: i + 1 })) })), /100/);
    assert.throws(() => parseReport(`{"pad":"${"x".repeat(600 * 1024)}"}`), /512 KiB/);
  });
  test("the package's test file reads as 96 firms and 201 sources", { skip: !process.env.OPPORTUNITY_REPORT && "OPPORTUNITY_REPORT is not set" }, () => {
    const { rows } = parseReport(readFileSync(process.env.OPPORTUNITY_REPORT!, "utf8"));
    assert.equal(rows.length, 96);
    assert.equal(rows.reduce((n, r) => n + r.links.length, 0), 201);
    assert.ok(rows.every((r) => r.domain?.endsWith(".example")));
  });
});

describe("pasted lines", () => {
  test("each line needs a firm, an https source and a reason; a bad line keeps its number", () => {
    const lines = parseLines(["Firma A | https://a.example/urun | Katalogda ETD49 var", "Eksik | https://b.example", "Firma C | http://c.example | gerekçe yeterince uzun", "Firma D | https://d.example/x | kısa"].join("\n"));
    assert.equal(lines[0].ok, true);
    assert.deepEqual(lines.slice(1).map((l) => [l.line, l.ok]), [[2, false], [3, false], [4, false]]);
    assert.throws(() => parseLines("   \n  "), /1 ile 100/);
  });
});

describe("preview", () => {
  const key = (name: string, domain: string | null) => ({ normName: normFirm(name), domain });
  const ctx: PreviewContext = {
    customers: [{ id: "c1", name: "Mevcut Müşteri A.Ş.", ...key("Mevcut Müşteri", "musteri.example") }],
    leads: [
      { id: "l1", name: "Bilinen Aday", ...key("Bilinen Aday", "aday.example"), customerId: null, archived: false, inCampaign: false },
      { id: "l2", name: "Çalışmadaki Aday", ...key("Çalışmadaki Aday", "calisma.example"), customerId: null, archived: false, inCampaign: true },
      { id: "l3", name: "Dönüşmüş Aday", ...key("Dönüşmüş Aday", "donusmus.example"), customerId: "c9", archived: false, inCampaign: false },
    ],
    restricted: [key("Rakip Firma", "rakip.example")],
  };
  const text = [
    "Yeni Firma | https://yeni.example/u | Katalogda ürün var",
    "Rakip Firma Ltd | https://rakip.example/u | Katalogda ürün var",
    "Başka Ad | https://shop.rakip.example/u | Alt alan adı da engelli",
    "Mevcut Müşteri | https://musteri.example/u | Zaten müşterimiz",
    "Bilinen Aday | https://aday.example/u | Aynı aday, bağlanır",
    "Bilinen Aday | https://farkli.example/u | Aynı ad, başka site",
    "Çalışmadaki Aday | https://calisma.example/u | Zaten bu çalışmada",
    "Dönüşmüş Aday | https://donusmus.example/u | Müşteri oldu",
    "Yeni Firma | https://yeni.example/v | Paket içinde tekrar",
    "Bozuk satır",
  ].join("\n");
  test("blocked, customer, duplicate, converted and ambiguous rows are shown and not selectable; nothing is written", () => {
    const rows = previewIntake(parseLines(text), ctx);
    assert.deepEqual(
      rows.map((r) => r.status),
      ["yeni", "engelli", "engelli", "musteri", "aday", "tekrar", "mevcut", "musteri_oldu", "tekrar", "hatali"],
    );
    assert.deepEqual(rows.map((r) => r.selectable), [true, false, false, false, true, false, false, false, false, false]);
    assert.equal(rows[4].leadId, "l1");
    assert.deepEqual(previewCounts(rows), { selectable: 2, skipped: 8, sources: 9 });
  });
  test("the same name with a different site asks for a check instead of merging", () => {
    const rows = previewIntake(parseLines("Bilinen Aday | https://farkli.example/u | Aynı ad, başka site"), ctx);
    assert.equal(rows[0].status, "belirsiz");
    assert.equal(rows[0].selectable, false);
  });
});
