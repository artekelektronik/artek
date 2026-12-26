import assert from "node:assert/strict";
import { before, beforeEach, describe, test } from "node:test";
import { eq } from "drizzle-orm";
import { Forbidden } from "./guard";
import { openTestDatabase, resetTestDatabase, signedInAs, skipWithoutDatabase } from "./test-database";

// Ürün fırsatları against the isolated test database. Made-up firms and .example sites only.

const invoiceText = (n: number, taxId: string, name: string, line: string) => `Vergi Hariç Tutar: 1.000,00 TL
Vergiler Dahil Toplam Tutar: 1.200,00 TL
SAYIN
${name}
DENEME MAH. ÖRNEK SOK.
NO:1 ÜMRANİYE/ İSTANBUL
VKN: ${taxId}
ETTN: 00000000-0000-4000-8000-${String(n).padStart(12, "0")}
Tarih: 02-01-2025
Fatura No: AAA2025${String(n).padStart(9, "0")}
Senaryo: TEMELFATURA
Fatura Tipi: SATIS
Sıra No Mal Hizmet Miktar Birim Fiyat Mal Hizmet Tutarı KDV Oranı KDV Tutarı
1 ${line} 10,0 Adet 100 TL 1.000,00 TL %20,00 200,00 TL
QNB FİNANSBANK`;

const report = (rows: { sira: number; firma: string; web: string; sinyal?: string }[]) =>
  JSON.stringify({
    schema: "artek.firsat/1",
    rapor: "TEST · Deneme raporu",
    tarih: "2026-12-24",
    satirlar: rows.map((r) => ({
      sira: r.sira,
      sinyal: r.sinyal ?? "fazla_stok",
      soru: "Doğrudan alım yapıyor musunuz?",
      aday: { firma: r.firma, web: r.web, neden: "Örnek gerekçe.", kaynaklar: [{ baslik: "Katalog", url: `${r.web}/belge/1` }], iletisim: { eposta: `satis@${new URL(r.web).hostname}` } },
    })),
  });

describe("Ürün fırsatları", { skip: skipWithoutDatabase }, () => {
  let db: Awaited<ReturnType<typeof openTestDatabase>>;
  let schema: typeof import("../db/schema");
  let ops: typeof import("./opportunities");
  let imp: typeof import("./opportunity-import");
  let editor: Awaited<ReturnType<typeof signedInAs>>;
  let viewer: Awaited<ReturnType<typeof signedInAs>>;
  let productId: string;
  let otherProductId: string;
  let leadId: string; // an Aday whose research names the product's code
  const work = () => ({ kind: "urun" as const, productId, market: "Türkiye" as const });
  const rid = () => crypto.randomUUID();

  before(async () => {
    db = await openTestDatabase();
    schema = await import("../db/schema");
    ops = await import("./opportunities");
    imp = await import("./opportunity-import");
  });
  beforeEach(async () => {
    await resetTestDatabase();
    editor = await signedInAs(["admin"]);
    viewer = await signedInAs(["admin"]);
    await db.insert(schema.userPanel).values([
      { userId: editor.user.id, panel: "musteri", level: "duzenler" },
      { userId: editor.user.id, panel: "finans", level: "duzenler" },
      { userId: viewer.user.id, panel: "musteri", level: "gorur" },
    ]);
    const [p, q] = await db
      .insert(schema.product)
      .values([
        { code: "ART-9001", name: "Power Filter 6 A", category: "EMI Filtreleri", isTradeGoods: true, isMaterial: false, unit: "adet", showOnSite: false, manufacturer: "Corcom", manufacturerCode: "6ET1-F7003" },
        { code: "ART-9002", name: "ETD 49 Nüve", category: "Ferrit Nüveler", isTradeGoods: true, isMaterial: false, unit: "adet", showOnSite: false, manufacturer: "TDK", manufacturerCode: "ETD49" },
      ])
      .returning({ id: schema.product.id });
    productId = p.id;
    otherProductId = q.id;
    const [l] = await db
      .insert(schema.lead)
      .values({
        name: "Örnek Otomasyon Ltd. Şti.",
        normName: "örnek otomasyon",
        website: "https://ornek-otomasyon.example",
        contact: { email: "satis@ornek-otomasyon.example" },
        siteResearch: { summary: "Pano üreticisi.", points: ["Katalogda 6ET1-F7003 var."], productLines: ["EMI filtreleri"], sources: [{ title: "Katalog", url: "https://ornek-otomasyon.example/katalog" }], at: "2026-12-01T09:00:00.000Z", seconds: 12, model: "test" },
      })
      .returning({ id: schema.lead.id });
    leadId = l.id;
  });

  test("scanning shows the Aday whose research names the code, keeps a buyer as a reference, and writes nothing", async () => {
    const { importAndConfirm } = await import("./test-database");
    await importAndConfirm(editor.headers, { fileName: "1.pdf", sha256: "s1", text: invoiceText(1, "1111111111", "MEVCUT MÜŞTERİ LİMİTED ŞİRKETİ", "POWER FILTER 6A") });
    const [inv] = await db.select().from(schema.invoice);
    await db.update(schema.invoiceLine).set({ productId }).where(eq(schema.invoiceLine.invoiceId, inv.id));

    const board = await ops.loadBoard(editor.headers, work());
    assert.equal(board.rows.length, 1);
    assert.equal(board.rows[0].signal, "kod");
    assert.equal(board.rows[0].opportunityId, null);
    assert.equal(board.rows[0].stage, "incele");
    assert.deepEqual(board.references.map((r) => r.kind), ["alim"]);
    assert.ok(board.references[0].href.startsWith("/musteriler?secili="));
    assert.equal(board.stock.state, "ok");
    assert.equal(board.canEdit, true);
    assert.equal((await db.select().from(schema.salesCampaign)).length, 0);
    assert.equal((await db.select().from(schema.leadOpportunity)).length, 0);
  });

  test("Özel trafo is a work of its own: buyers come from Özel trafo invoice lines, Adaylar from trafo wording, and the question is about winding", async () => {
    const { importAndConfirm } = await import("./test-database");
    await importAndConfirm(editor.headers, { fileName: "2.pdf", sha256: "s2", text: invoiceText(2, "2222222222", "TRAFO ALAN MÜŞTERİ LİMİTED ŞİRKETİ", "ÖZEL SARGILI TRAFO 250VA") });
    await importAndConfirm(editor.headers, { fileName: "3.pdf", sha256: "s3", text: invoiceText(3, "3333333333", "NÜVE ALAN MÜŞTERİ LİMİTED ŞİRKETİ", "ETD49 FERRİT NÜVE") });
    const [trafoLead] = await db
      .insert(schema.lead)
      .values({
        name: "Deneme Güç Sistemleri A.Ş.",
        normName: "deneme güç sistemleri",
        website: "https://deneme-guc.example",
        contact: {},
        deepResearch: { summary: "UPS ve güç kaynağı üreticisi; trafolarını dışarıdan sardırıyor.", points: [], productLines: [], sources: [], at: "2026-12-01T09:00:00.000Z", seconds: 10, model: "test" },
      })
      .returning({ id: schema.lead.id });
    const ozel = { kind: "ozel" as const, groupKey: "ozel:trafo", market: "Türkiye" as const };

    const board = await ops.loadBoard(editor.headers, ozel);
    assert.equal(board.work.kind, "ozel");
    assert.equal(board.work.name, "Özel trafo");
    assert.equal(board.stock.state, "ozel");
    assert.deepEqual(board.references.map((r) => [r.kind, r.name]), [["alim", "TRAFO ALAN MÜŞTERİ LİMİTED ŞİRKETİ"]]);
    assert.deepEqual(board.rows.map((r) => [r.leadId, r.signal]), [[trafoLead.id, "aile"]]);
    assert.match(board.rows[0].question, /sarılan trafo/);

    // The bobin line sees neither the trafo buyer nor the trafo Aday; the EMI product sees nothing of either.
    const bobin = await ops.loadBoard(editor.headers, { kind: "ozel", groupKey: "ozel:bobin", market: "Türkiye" });
    assert.equal(bobin.references.length, 0);
    assert.equal(bobin.rows.length, 0);
    assert.equal((await ops.loadBoard(editor.headers, work())).rows.some((r) => r.leadId === trafoLead.id), false);

    // Writing opens a campaign of kind ozel; it appears in Tüm işler with the work's name, and the firm's EMI work stays apart.
    await ops.saveDraft(editor.headers, { target: { leadId: trafoLead.id, work: ozel }, requestId: rid() });
    const [campaign] = await db.select().from(schema.salesCampaign);
    assert.equal(campaign.kind, "ozel");
    assert.equal(campaign.groupKey, "ozel:trafo");
    assert.equal(campaign.productId, null);
    const all = await ops.allWork(editor.headers);
    assert.deepEqual(all.items.map((x) => [x.name, x.work.kind, x.work.name]), [["Deneme Güç Sistemleri A.Ş.", "ozel", "Özel trafo"]]);
    await assert.rejects(ops.loadBoard(editor.headers, { kind: "ozel", groupKey: "ozel:kablo", market: "Türkiye" }));

    // The Satış overview card counts the same open work, per work, with a link back to it.
    const today = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Istanbul" }).format(new Date());
    await ops.planFollowUp(editor.headers, { target: { leadId, work: work() }, requestId: rid(), on: today });
    const summary = await ops.opportunitySummary(editor.headers);
    assert.equal(summary.drafts, 1);
    assert.equal(summary.followUps, 1);
    assert.equal(summary.overdue, 1);
    assert.equal(summary.reached, 0);
    assert.deepEqual(summary.works.map((w) => [w.name, w.drafts, w.followUps]), [["Özel trafo", 1, 0], ["Power Filter 6 A", 0, 1]]);
    assert.equal(summary.works[0].href, "/musteriler/adaylar/firsatlar?ozel=ozel%3Atrafo");
  });

  test("the first draft opens the work; approval, copy, Gmail statement and closing outcome follow the rules", async () => {
    const target = { leadId, work: work() };
    const r1 = await ops.saveDraft(editor.headers, { target, requestId: rid() });
    let board = await ops.loadBoard(editor.headers, work());
    const row = board.rows[0];
    assert.equal(row.opportunityId, r1.id);
    assert.equal(row.stage, "taslak");
    assert.equal(row.approved, false);
    assert.match(row.draftBody, /Artek Elektronik’ten yazıyorum/);
    assert.ok(!row.draftBody.includes("ART-9001"), "the Artek code never goes into the text");

    // Copying before approval is refused, so is a Gmail statement.
    await assert.rejects(ops.approvedText(editor.headers, r1.id, row.draftVersion), /onaylayın/);
    await assert.rejects(
      ops.recordContact(editor.headers, { target: { opportunityId: r1.id }, requestId: rid(), channel: "eposta", at: "2026-12-26T09:00", outcome: "Yanıt bekleniyor", followUpOn: "2099-01-01", declared: true }),
      /onaylı bir metin/,
    );
    await assert.rejects(ops.approveDraft(editor.headers, { opportunityId: r1.id, requestId: rid(), expectedVersion: row.version, subject: row.subject, body: row.draftBody, checked: false as unknown as true }), /kontrol kutusunu/);

    const r2 = await ops.approveDraft(editor.headers, { opportunityId: r1.id, requestId: rid(), expectedVersion: row.version, subject: row.subject, body: row.draftBody, checked: true });
    const text = await ops.approvedText(editor.headers, r1.id, row.draftVersion);
    assert.equal(text.body, row.draftBody);

    // The person's statement that they sent it from Gmail: e-mail channel only, once per approved text, kept as a statement.
    await assert.rejects(
      ops.recordContact(editor.headers, { target: { opportunityId: r1.id }, requestId: rid(), expectedVersion: r2.version, channel: "telefon", at: "2026-12-26T09:00", outcome: "Yanıt bekleniyor", followUpOn: "2099-01-01", declared: true }),
      /e-posta kanalıyla/,
    );
    const r3 = await ops.recordContact(editor.headers, { target: { opportunityId: r1.id }, requestId: rid(), expectedVersion: r2.version, channel: "eposta", at: "2026-12-26T09:00", outcome: "Yanıt bekleniyor", followUpOn: "2099-01-01", declared: true });
    await assert.rejects(
      ops.recordContact(editor.headers, { target: { opportunityId: r1.id }, requestId: rid(), expectedVersion: r3.version, channel: "eposta", at: "2026-12-26T09:05", outcome: "Yanıt bekleniyor", followUpOn: "2099-01-01", declared: true }),
      /zaten kaydedildi/,
    );
    board = await ops.loadBoard(editor.headers, work());
    assert.equal(board.rows[0].stage, "takip");
    assert.equal(board.rows[0].followUpOn, "2099-01-01");
    const history = await ops.opportunityHistory(editor.headers, r1.id);
    assert.deepEqual(history.map((e) => e.action), ["taslak", "onay", "gmail_beyani"]);
    assert.equal(history[2].source, "kullanici_beyani");

    // A future time and a missing follow-up day are refused; a closing outcome closes this work only.
    await assert.rejects(ops.recordContact(editor.headers, { target: { opportunityId: r1.id }, requestId: rid(), channel: "telefon", at: "2999-01-01T09:00", outcome: "Görüşüldü", followUpOn: "2999-01-02" }), /gelecekte/);
    await assert.rejects(ops.recordContact(editor.headers, { target: { opportunityId: r1.id }, requestId: rid(), channel: "telefon", at: "2026-12-26T10:00", outcome: "Görüşüldü", followUpOn: "" }), /takip tarihi gerekli/);
    const otherWork = { kind: "urun" as const, productId: otherProductId, market: "Türkiye" as const };
    await ops.planFollowUp(editor.headers, { target: { leadId, work: otherWork }, requestId: rid(), on: "2099-02-02" });
    await ops.recordContact(editor.headers, { target: { opportunityId: r1.id }, requestId: rid(), channel: "telefon", at: "2026-12-26T10:00", outcome: "Bu ürünle ilgilenmiyor", followUpOn: "" });
    board = await ops.loadBoard(editor.headers, work());
    assert.equal(board.rows[0].stage, "kapali");
    assert.equal(board.rows[0].closeReason, "Bu ürünle ilgilenmiyor");
    assert.equal(board.rows[0].approved, false);
    const other = await ops.loadBoard(editor.headers, otherWork);
    assert.equal(other.rows[0].stage, "takip", "the other product's work is untouched");

    // Reopening returns it to review without the old dates or approval.
    await ops.returnToReview(editor.headers, { opportunityId: r1.id, requestId: rid() });
    board = await ops.loadBoard(editor.headers, work());
    assert.equal(board.rows[0].stage, "incele");
    assert.equal(board.rows[0].followUpOn, null);
  });

  test("the same request twice writes once, and a stale version is refused", async () => {
    const target = { leadId, work: work() };
    const requestId = rid();
    const a = await ops.saveDraft(editor.headers, { target, requestId });
    const b = await ops.saveDraft(editor.headers, { target, requestId });
    assert.equal(a.version, b.version);
    assert.equal((await ops.opportunityHistory(editor.headers, a.id)).length, 1);
    await assert.rejects(ops.planFollowUp(editor.headers, { target: { opportunityId: a.id }, requestId: rid(), expectedVersion: a.version + 5, on: "2099-01-01" }), /başka bir yerde değişti/);
    await assert.rejects(ops.planFollowUp(editor.headers, { target: { opportunityId: a.id }, requestId: rid(), on: "2000-01-01" }), /bugün veya sonrası/);
  });

  test("Rakip · Bilgi paylaşma closes the firm's work everywhere, blocks every write and copy, and lifting keeps them closed", async () => {
    const otherWork = { kind: "grup" as const, groupKey: "Ferrit Nüveler", market: "Türkiye" as const };
    const d = await ops.saveDraft(editor.headers, { target: { leadId, work: work() }, requestId: rid() });
    const row = (await ops.loadBoard(editor.headers, work())).rows[0];
    await ops.approveDraft(editor.headers, { opportunityId: d.id, requestId: rid(), expectedVersion: row.version, subject: row.subject, body: row.draftBody, checked: true });
    await ops.planFollowUp(editor.headers, { target: { leadId, work: otherWork }, requestId: rid(), on: "2099-03-03" });
    // The same firm written differently, as a second Aday: blocked by name.
    const [twin] = await db.insert(schema.lead).values({ name: "ÖRNEK OTOMASYON SAN. VE TİC. LTD. ŞTİ.", normName: "örnek otomasyon x", website: "https://www.ornek-otomasyon.example/tr" }).returning({ id: schema.lead.id });

    await assert.rejects(ops.blockFirm(editor.headers, { leadId, requestId: rid(), confirmed: false }), /açık onay/);
    await assert.rejects(ops.blockFirm(viewer.headers, { leadId, requestId: rid(), confirmed: true }), Forbidden);
    const requestId = rid();
    const result = await ops.blockFirm(editor.headers, { leadId, requestId, confirmed: true });
    assert.equal(result.closed, 2);
    assert.ok(result.leadIds.includes(twin.id));
    await assert.rejects(ops.blockFirm(editor.headers, { leadId, requestId: rid(), confirmed: true }), /zaten engelli/);

    const board = await ops.loadBoard(editor.headers, work());
    assert.equal(board.rows[0].stage, "kapali");
    assert.ok(board.rows[0].restricted);
    assert.equal(board.rows[0].approved, false);
    assert.equal(board.rows[0].draftBody, "");
    assert.equal(board.restrictions.length, 1);
    assert.equal((await ops.loadBoard(editor.headers, otherWork)).rows[0].stage, "kapali");
    assert.equal((await ops.allWork(editor.headers)).items.length, 0);
    await assert.rejects(ops.approvedText(editor.headers, d.id, row.draftVersion), /Rakip/);
    await assert.rejects(ops.saveDraft(editor.headers, { target: { opportunityId: d.id }, requestId: rid() }), /Rakip/);
    await assert.rejects(ops.returnToReview(editor.headers, { opportunityId: d.id, requestId: rid() }), /Rakip/);
    await assert.rejects(ops.closeOpportunity(editor.headers, { target: { leadId, work: work() }, requestId: rid(), reason: "Rakip · Bilgi paylaşma" }), /firma genelinde/);

    // Lifting needs its own confirmation; the old work stays closed until someone reopens each piece.
    const restrictionId = board.restrictions[0].id;
    await assert.rejects(ops.liftRestriction(editor.headers, { restrictionId, requestId: rid(), confirmed: false }), /açık onay/);
    const lifted = await ops.liftRestriction(editor.headers, { restrictionId, requestId: rid(), confirmed: true });
    assert.equal(lifted.stillClosed, 2);
    const after = await ops.loadBoard(editor.headers, work());
    assert.equal(after.rows[0].stage, "kapali");
    assert.equal(after.rows[0].restricted, null);
    assert.equal(after.rows[0].closedByRestriction, true);
    assert.equal(after.restrictions.length, 0);
    await ops.returnToReview(editor.headers, { opportunityId: d.id, requestId: rid() });
    assert.equal((await ops.loadBoard(editor.headers, work())).rows[0].stage, "incele");
  });

  test("a report adds new Adaylar once; customers, blocked firms and a second upload add nothing", async () => {
    const { importAndConfirm } = await import("./test-database");
    await importAndConfirm(editor.headers, { fileName: "1.pdf", sha256: "s1", text: invoiceText(1, "1111111111", "MEVCUT MÜŞTERİ LİMİTED ŞİRKETİ", "FERRİTNUVE(EE25)") });
    await ops.blockFirm(editor.headers, { leadId, requestId: rid(), confirmed: true });
    const text = report([
      { sira: 1, firma: "Yeni Firma A.Ş.", web: "https://yeni-firma.example" },
      { sira: 2, firma: "Mevcut Müşteri Ltd", web: "https://mevcut-musteri.example" },
      { sira: 3, firma: "Örnek Otomasyon", web: "https://ornek-otomasyon.example" },
      { sira: 4, firma: "İkinci Yeni Ltd", web: "https://ikinci-yeni.example", sinyal: "ayni_kod" },
    ]);
    const parsed = imp.parseReport(text);
    const preview = await ops.previewRows(editor.headers, work(), parsed.rows);
    assert.deepEqual(preview.map((p) => p.status), ["yeni", "musteri", "engelli", "yeni"]);
    assert.deepEqual(preview.map((p) => p.selectable), [true, false, false, true]);

    const requestId = rid();
    const input = { work: work(), requestId, report: parsed.report, reportDate: parsed.date, rows: parsed.rows };
    const first = await ops.commitRows(editor.headers, input);
    assert.equal(first.leadsAdded, 2);
    assert.equal(first.opportunities, 2);
    assert.equal(first.sources, 2);
    assert.equal(first.skipped.length, 2);
    const again = await ops.commitRows(editor.headers, { ...input, requestId: rid() });
    assert.equal(again.opportunities, 0);
    assert.equal(again.sources, 0);
    assert.equal(again.leadsAdded, 0);
    const board = await ops.loadBoard(editor.headers, work());
    assert.deepEqual(board.rows.map((r) => r.signal), ["ayni_kod", "fazla_stok"], "same-code rows come first");
    assert.equal(board.rows[0].links.length, 1);
    assert.equal((await db.select().from(schema.lead)).length, 2 + 1, "two new Adaylar and the blocked one; the customer stays a Müşteri");
    const log = await db.select().from(schema.activityLog);
    assert.ok(log.some((e) => e.entity === "firsat" && e.action === "eklendi"));
  });

  test("without the Müşteri panel the screen is refused; with view level nothing can be written", async () => {
    const stranger = await signedInAs(["admin"]);
    await assert.rejects(ops.loadBoard(stranger.headers, work()), Forbidden);
    const board = await ops.loadBoard(viewer.headers, work());
    assert.equal(board.canEdit, false);
    await assert.rejects(ops.saveDraft(viewer.headers, { target: { leadId, work: work() }, requestId: rid() }), Forbidden);
    await assert.rejects(ops.commitRows(viewer.headers, { work: work(), requestId: rid(), report: "x", reportDate: null, rows: imp.parseReport(report([{ sira: 1, firma: "Firma", web: "https://f.example" }])).rows }), Forbidden);
    await assert.rejects(ops.loadBoard(editor.headers, { kind: "urun", productId: crypto.randomUUID(), market: "Türkiye" }), /bulunamadı/);
  });

  test("the morning customer e-mail is not sent to a blocked firm", async () => {
    const { importAndConfirm } = await import("./test-database");
    await importAndConfirm(editor.headers, { fileName: "1.pdf", sha256: "s1", text: invoiceText(1, "1111111111", "RAKİP FİRMA LİMİTED ŞİRKETİ", "FERRİTNUVE(EE25)") });
    const [c] = await db.select().from(schema.customer);
    await db.update(schema.customer).set({ email: "info@rakip.example" }).where(eq(schema.customer.id, c.id));
    const [s] = await db.insert(schema.assistantSuggestion).values({ customerId: c.id, forDay: "2026-12-26", kind: "eposta", reason: "Deneme", subject: "Konu", body: "Metin" }).returning({ id: schema.assistantSuggestion.id });
    await ops.blockFirm(editor.headers, { customerId: c.id, requestId: rid(), confirmed: true });
    const { sendSuggestionEmail } = await import("./suggestions");
    let sent = 0;
    await assert.rejects(sendSuggestionEmail(editor.headers, { id: s.id, subject: "Konu", body: "Metin", nextFollowUpOn: "" }, async () => void sent++), /Rakip/);
    assert.equal(sent, 0);
    const [after] = await db.select().from(schema.assistantSuggestion);
    assert.equal(after.status, "bekliyor");
  });
});
