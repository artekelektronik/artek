import assert from "node:assert/strict";
import { eq } from "drizzle-orm";
import { after, before, beforeEach, describe, test } from "node:test";
import { missingNumbers, priorityOf, summarize } from "./finance-calc";
import { matchCustomer, matchProduct, prepareProducts } from "./invoice-match";
import { importAndConfirm, lokasyonIdsByName, openTestDatabase, resetTestDatabase, signedInAs, skipWithoutDatabase } from "./test-database";

// Made-up invoices in the QNB Dijital Köprü layout; no real customer.
function invoiceText({
  ettn,
  number,
  date,
  taxId = "1234567890",
  name = "ÖRNEK ELEKTRONİK LİMİTED ŞİRKETİ",
  net = "1.000,00",
  type = "SATIS",
}: {
  ettn: string;
  number: string;
  date: string;
  taxId?: string;
  name?: string;
  net?: string;
  type?: string;
}) {
  return `Vergi Hariç Tutar: ${net} TL
Vergiler Dahil Toplam Tutar: ${net} TL
SAYIN
${name}
DENEME MAH. ÖRNEK SOK.
NO:1 ÜMRANİYE/ İSTANBUL
Vergi Dairesi: ÜMRANİYE
VKN: ${taxId}
ETTN: ${ettn}
Tarih: ${date}
Fatura No: ${number}
Senaryo: TEMELFATURA
Fatura Tipi: ${type}
Sıra No Mal Hizmet Miktar Birim Fiyat Mal Hizmet Tutarı KDV Oranı KDV Tutarı
1 FERRİTNUVE(EE25) 10,0 Adet 100 TL ${net} TL %20,00 200,00 TL
QNB FİNANSBANK`;
}
const ettn = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

describe("missing invoice numbers", () => {
  test("gaps are found per series, e-Fatura and e-Arşiv apart", () => {
    const gaps = missingNumbers([
      { number: "AAA2025000000001", scenario: "TEMELFATURA", issuedOn: "2025-01-02" },
      { number: "AAA2025000000005", scenario: "TEMELFATURA", issuedOn: "2025-01-09" },
      { number: "AAA2025000000002", scenario: "EARSIVFATURA", issuedOn: "2025-01-03" },
      { number: "AAA2025000000003", scenario: "EARSIVFATURA", issuedOn: "2025-01-04" },
    ]);
    assert.deepEqual(gaps, [{ series: "e-Fatura 2025", from: 2, to: 4, after: "2025-01-02", before: "2025-01-09" }]);
  });
});

describe("priorities", () => {
  const base = { sales: 1000, invoices: 1, orderDays: 1, firstOn: "2025-01-01", lastOn: "2025-01-01", groups: ["Ferrit nüve ve toroid"] };
  test("a regular who stopped buying comes first", () => {
    assert.equal(priorityOf({ ...base, orderDays: 3, invoices: 3 }, 50, "2025-06-01").no, 1);
  });
  test("a big one-off buyer is asked back; a small old one waits", () => {
    assert.equal(priorityOf(base, 12, "2025-06-01").no, 2);
    assert.equal(priorityOf(base, 90, "2025-06-01").no, 5);
  });
  test("an active top-10 customer is offered what it doesn't buy yet", () => {
    const p = priorityOf({ ...base, lastOn: "2025-05-20" }, 3, "2025-06-01");
    assert.equal(p.no, 3);
    assert.match(p.talk, /trafo/);
  });
  test("summaries leave IADE to the caller and count one order per day", () => {
    const s = summarize(
      [
        { id: "a", customerId: "c1", issuedOn: "2025-01-01", netAmount: 100 },
        { id: "b", customerId: "c1", issuedOn: "2025-01-01", netAmount: 50 },
        { id: "c", customerId: "c2", issuedOn: "2025-02-01", netAmount: 50 },
      ],
      [],
      [{ id: "c1", city: "İSTANBUL" }, { id: "c2", city: "ANKARA" }],
    );
    assert.equal(s.total, 200);
    assert.equal(s.customers[0].orderDays, 1);
    assert.equal(s.repeatCount, 0);
  });
});

describe("invoice import, CRM and reminders", { skip: skipWithoutDatabase }, () => {
  let db: Awaited<ReturnType<typeof openTestDatabase>>;
  let schema: typeof import("../db/schema");
  let invoices: typeof import("./invoices");
  let admin: Awaited<ReturnType<typeof signedInAs>>;

  const file = (n: number, extra: Partial<Parameters<typeof invoiceText>[0]> = {}) => ({
    fileName: `fatura-${n}.pdf`,
    sha256: `sha-${n}`,
    text: invoiceText({ ettn: ettn(n), number: `AAA2025${String(n).padStart(9, "0")}`, date: "07-04-2025", ...extra }),
  });
  const upload = (headers: Headers, n: number, extra: Partial<Parameters<typeof invoiceText>[0]> = {}) =>
    invoices.importInvoiceText(headers, file(n, extra));
  const confirmed = (headers: Headers, n: number, extra: Partial<Parameters<typeof invoiceText>[0]> = {}) => importAndConfirm(headers, file(n, extra));

  before(async () => {
    db = await openTestDatabase();
    schema = await import("../db/schema");
    invoices = await import("./invoices");
  });
  // An admin given both panels by name, as Merve gives them on the user page.
  async function adminWithPanels(panels: { musteri?: "gorur" | "duzenler"; finans?: "gorur" | "duzenler" }) {
    const signed = await signedInAs(["admin"]);
    const grants = Object.entries(panels).map(([panel, level]) => ({ userId: signed.user.id, panel: panel as "musteri" | "finans", level: level! }));
    if (grants.length) await db.insert(schema.userPanel).values(grants);
    return signed;
  }

  beforeEach(async () => {
    await resetTestDatabase();
    admin = await adminWithPanels({ musteri: "duzenler", finans: "duzenler" });
  });
  after(async () => {
    await resetTestDatabase();
  });

  test("the latest invoices come newest first, drafts too, as many as asked", async () => {
    await confirmed(admin.headers, 1, { date: "01-04-2025" });
    await upload(admin.headers, 2, { date: "09-04-2025" });
    await confirmed(admin.headers, 3, { date: "05-04-2025" });
    const recent = await invoices.recentInvoices(admin.headers, 2);
    assert.deepEqual(recent.map((r) => [r.issuedOn, r.status]), [["2025-04-09", "taslak"], ["2025-04-05", "onaylandi"]]);
  });

  test("drafts from before costs were tracked are confirmed as they are, in batches, by a Finans editor", async () => {
    await upload(admin.headers, 1, { date: "01-04-2025" });
    await upload(admin.headers, 2, { date: "05-09-2026", taxId: "9999999999", name: "BAŞKA FİRMA A.Ş." });
    await upload(admin.headers, 3, { date: "15-10-2026" });
    assert.equal(await invoices.countOldDrafts(admin.headers, "2026-10-01"), 2);
    const viewer = await adminWithPanels({ finans: "gorur" });
    await assert.rejects(invoices.confirmOldDrafts(viewer.headers, "2026-10-01"));

    assert.deepEqual(await invoices.confirmOldDrafts(admin.headers, "2026-10-01", 1), { confirmed: 1, more: true });
    assert.deepEqual(await invoices.confirmOldDrafts(admin.headers, "2026-10-01", 1), { confirmed: 1, more: false });
    assert.equal(await invoices.countOldDrafts(admin.headers, "2026-10-01"), 0);
    const rows = await db.select({ issuedOn: schema.invoice.issuedOn, status: schema.invoice.status, customerId: schema.invoice.customerId, stockDocumentId: schema.invoice.stockDocumentId }).from(schema.invoice).orderBy(schema.invoice.issuedOn);
    assert.deepEqual(
      rows.map((r) => [r.issuedOn, r.status, Boolean(r.customerId), r.stockDocumentId]),
      [
        ["2025-04-01", "onaylandi", true, null],
        ["2026-09-05", "onaylandi", true, null],
        ["2026-10-15", "taslak", false, null],
      ],
      "October stays for the real confirmation, with its stock",
    );
    assert.equal((await db.select().from(schema.customer)).length, 2);
    assert.ok((await db.select().from(schema.invoiceLine)).every((l) => l.productId === null));
    assert.equal((await db.select().from(schema.stockMovement)).length, 0);
  });

  test("the same invoice uploaded twice is added once", async () => {
    assert.equal((await upload(admin.headers, 1)).status, "eklendi");
    const again = await upload(admin.headers, 1);
    assert.equal(again.status, "tekrar");
    assert.equal((await db.select().from(schema.invoice)).length, 1);
    assert.equal((await db.select().from(schema.invoiceLine)).length, 1);
  });

  test("invoices of one buyer share a customer; another tax id is another customer", async () => {
    await confirmed(admin.headers, 1);
    await confirmed(admin.headers, 2);
    await confirmed(admin.headers, 3, { taxId: "9999999999", name: "BAŞKA FİRMA A.Ş." });
    const customers = await db.select().from(schema.customer);
    assert.equal(customers.length, 2);
    assert.equal(customers.find((c) => c.taxId === "1234567890")?.city, "İSTANBUL");
  });

  test("uploading needs the Finans paneli with edit rights, not just the admin role", async () => {
    const { Forbidden } = await import("./guard");
    const muhendis = await signedInAs(["muhendis"]);
    await assert.rejects(upload(muhendis.headers, 1), Forbidden);
    const plainAdmin = await adminWithPanels({});
    await assert.rejects(upload(plainAdmin.headers, 1), Forbidden);
    const viewer = await adminWithPanels({ finans: "gorur" });
    await assert.rejects(upload(viewer.headers, 1), Forbidden);
  });

  test("a Müşteri paneli viewer can read a card but not change it", async () => {
    const { Forbidden } = await import("./guard");
    await confirmed(admin.headers, 1);
    const [c] = await db.select().from(schema.customer);
    const crm = await import("./crm");
    const viewer = await adminWithPanels({ musteri: "gorur" });
    assert.equal((await crm.customerCard(viewer.headers, c.id))?.id, c.id);
    await assert.rejects(crm.addCustomerNote(viewer.headers, { customerId: c.id, body: "x" }), Forbidden);
  });

  test("panels are given only to active admins, and every change is audited", async () => {
    const { updatePanels } = await import("./user-admin");
    const target = await signedInAs(["admin"]);
    await updatePanels(admin.headers, target.user.id, { musteri: "gorur", finans: "yok" });
    const grants = await db.select().from(schema.userPanel).where(eq(schema.userPanel.userId, target.user.id));
    assert.deepEqual(grants.map((g) => [g.panel, g.level]), [["musteri", "gorur"]]);
    const [log] = await db.select().from(schema.auditLog).where(eq(schema.auditLog.action, "user.panels"));
    assert.deepEqual(log.after, { panels: { musteri: "gorur" } });

    const muhendis = await signedInAs(["muhendis"]);
    await assert.rejects(updatePanels(admin.headers, muhendis.user.id, { musteri: "gorur", finans: "yok" }), /yöneticilere/);
  });

  test("an unreadable file is reported, not stored", async () => {
    const r = await invoices.importInvoiceText(admin.headers, { fileName: "bos.pdf", sha256: "x", text: "" });
    assert.equal(r.status, "okunamadi");
    assert.equal((await db.select().from(schema.invoice)).length, 0);
  });

  test("CRM edits and notes are kept on the customer", async () => {
    await confirmed(admin.headers, 1);
    const [c] = await db.select().from(schema.customer);
    const crm = await import("./crm");
    await crm.updateCustomer(admin.headers, {
      id: c.id,
      phone: "0212 000 00 00",
      email: "info@ornek.example",
      website: "",
      about: "",
      contactSource: "",
      status: "arandi",
      nextFollowUpOn: "2025-04-10",
      followUpChannel: "eposta",
    });
    await crm.addCustomerNote(admin.headers, { customerId: c.id, body: "Mayısta yeni proje var." });
    const card = await crm.customerCard(admin.headers, c.id);
    assert.equal(card?.status, "arandi");
    assert.equal(card?.followUpChannel, "eposta");
    assert.equal(card?.notes[0].body, "Mayısta yeni proje var.");
    await assert.rejects(
      crm.updateCustomer(admin.headers, { id: c.id, phone: "", email: "yanlis", website: "", about: "", contactSource: "", status: "arandi", nextFollowUpOn: "", followUpChannel: "telefon" }),
      /E-posta/,
    );
  });

  test("a quiet week queues one invoice reminder; follow-ups due go to admins once a day", async () => {
    const { queueFinanceReminders, invoiceReminderTo } = await import("./finance-reminders");
    await adminWithPanels({ finans: "duzenler" }); // no Müşteri paneli: not a recipient
    const now = new Date("2025-05-01T06:00:00Z");
    await confirmed(admin.headers, 1);
    await db.update(schema.invoice).set({ uploadedAt: new Date("2025-04-20T10:00:00Z") });
    const [c] = await db.select().from(schema.customer);
    await db.update(schema.customer).set({ nextFollowUpOn: "2025-05-01" });

    assert.deepEqual((await queueFinanceReminders(now)).sort(), ["crm_takip", "fatura_hatirlatma"]);
    assert.deepEqual(await queueFinanceReminders(new Date(now.getTime() + 60 * 60_000)), []);

    const sent = await db.select().from(schema.notification);
    assert.deepEqual(sent.find((n) => n.kind === "fatura_hatirlatma")?.recipients, [invoiceReminderTo]);
    // Only admins holding the Müşteri paneli get the follow-up list.
    const takip = sent.find((n) => n.kind === "crm_takip");
    assert.deepEqual(takip?.recipients, [admin.user.email]);
    assert.match(takip!.body, new RegExp(c.id));

    // A week later, still nothing uploaded: one more reminder.
    assert.ok((await queueFinanceReminders(new Date(now.getTime() + 7 * 86_400_000))).includes("fatura_hatirlatma"));
  });

  test("a recent upload means no reminder", async () => {
    const { queueFinanceReminders } = await import("./finance-reminders");
    await upload(admin.headers, 1);
    assert.deepEqual(await queueFinanceReminders(new Date()), []);
  });

  describe("review and confirmation", () => {
    let lokasyon: Awaited<ReturnType<typeof lokasyonIdsByName>>;
    let core: string;
    const lines = (productId: string | null, stockQuantity: string | null = null) => [{ seq: 1, productId, stockQuantity }];
    const manualSample = {
      number: "X",
      issuedOn: "2025-04-07",
      type: "SATIS" as const,
      scenario: "TEMELFATURA" as const,
      kdvRate: 20,
      customerId: null,
      buyer: { name: "BAŞKA FİRMA", taxId: "5555555555" },
      lines: [{ description: "KARGO", quantity: "1", unit: "Adet", unitPrice: "50", productId: null }],
    };
    const stockOf = async (productId: string) =>
      (await db.select().from(schema.stock)).find((s) => s.productId === productId && s.lokasyonId === lokasyon["Karaköy Mağaza"])?.physical;

    beforeEach(async () => {
      lokasyon = await lokasyonIdsByName();
      const [p] = await db
        .insert(schema.product)
        .values({ code: "T-EE25", name: "EE 25", category: "Ferrit", isTradeGoods: true, isMaterial: false, unit: "adet", showOnSite: false, manufacturerCode: "EE25" })
        .returning();
      core = p.id;
      const { recordReceipt } = await import("./receipts");
      await recordReceipt(admin.headers, {
        supplier: "Test",
        reference: "T-1",
        lokasyonId: lokasyon["Karaköy Mağaza"],
        lines: [{ productId: core, quantity: "25" }],
        idempotencyKey: crypto.randomUUID(),
      });
    });

    test("an upload is a draft: the PDF is kept, no Müşteri is made and nothing counts until it is confirmed", async () => {
      const { loadSalesSummary } = await import("./finance");
      const r = await invoices.importInvoiceText(admin.headers, { ...file(1), bytes: new Uint8Array([37, 80, 68, 70]) });
      assert.equal(r.status, "eklendi");
      const [row] = await db.select().from(schema.invoice);
      assert.equal(row.status, "taslak");
      assert.equal(row.customerId, null);
      assert.equal(row.buyer.taxId, "1234567890");
      assert.equal((await db.select().from(schema.customer)).length, 0);
      assert.equal((await loadSalesSummary()).total, 0);
      assert.deepEqual([...(await invoices.invoicePdf(admin.headers, row.id))!.bytes], [37, 80, 68, 70]);
      assert.equal(await stockOf(core), "25.000");
    });

    test("confirming takes the matched lines from the chosen Lokasyon and adds the invoice to Finans", async () => {
      const { loadSalesSummary } = await import("./finance");
      const r = await upload(admin.headers, 1);
      assert.ok("id" in r);
      const review = await invoices.invoiceReview(admin.headers, r.id);
      assert.equal(review?.lines[0].productId, core, "EE25 on the line matches the product's manufacturer code");
      assert.equal(review?.customerMatch.customerId, null);

      await invoices.confirmInvoice(admin.headers, { id: r.id, customerId: "yeni", lokasyonId: lokasyon["Karaköy Mağaza"], lines: lines(core, "10") });
      assert.equal(await stockOf(core), "15.000");
      const [inv] = await db.select().from(schema.invoice);
      assert.equal(inv.status, "onaylandi");
      assert.ok(inv.stockDocumentId);
      const moves = await db.select().from(schema.stockMovement).where(eq(schema.stockMovement.documentId, inv.stockDocumentId!));
      assert.deepEqual(moves.map((m) => [m.type, m.quantity]), [["satis_teslimati", "-10.000"]]);
      const [line] = await db.select().from(schema.invoiceLine);
      assert.deepEqual([line.productId, line.stockQuantity], [core, "10.000"]);
      const [c] = await db.select().from(schema.customer);
      assert.equal(inv.customerId, c.id);
      assert.equal((await loadSalesSummary()).total, 1000);

      await assert.rejects(
        invoices.confirmInvoice(admin.headers, { id: r.id, customerId: c.id, lokasyonId: lokasyon["Karaköy Mağaza"], lines: lines(core, "10") }),
        /zaten onaylandı/,
      );
      assert.equal(await stockOf(core), "15.000");
    });

    test("a sale at a Lokasyon awaiting its Açılış sayımı is recorded as its sale, and nothing leaves its stock", async () => {
      await db.update(schema.lokasyon).set({ openedAt: null }).where(eq(schema.lokasyon.id, lokasyon["Karaköy Mağaza"]));
      const r = await upload(admin.headers, 1);
      assert.ok("id" in r);
      const review = await invoices.invoiceReview(admin.headers, r.id);
      assert.equal(review?.lokasyon.find((l) => l.id === lokasyon["Karaköy Mağaza"])?.openedOn, null, "offered although not opened");
      assert.equal(review?.defaultLokasyonId, null);
      await assert.rejects(
        invoices.confirmInvoice(admin.headers, { id: r.id, customerId: "yeni", lokasyonId: lokasyon["Karaköy Mağaza"], lines: lines(core, "10") }),
        /açılış sayımı henüz yapılmadı/,
      );
      await invoices.confirmInvoice(admin.headers, { id: r.id, customerId: "yeni", lokasyonId: lokasyon["Karaköy Mağaza"], lines: lines(core) });
      const [inv] = await db.select().from(schema.invoice);
      assert.deepEqual([inv.status, inv.lokasyonId, inv.stockDocumentId], ["onaylandi", lokasyon["Karaköy Mağaza"], null]);
      assert.equal(await stockOf(core), "25.000");
      assert.equal((await invoices.invoiceList(admin.headers)).rows[0].lokasyon, "Karaköy Mağaza");
      const [logged] = await db.select().from(schema.activityLog).where(eq(schema.activityLog.action, "onaylandi"));
      assert.equal(logged.detail, "Stok değişmedi · Lokasyon: Karaköy Mağaza");
    });

    test("a confirmed sale's Lokasyon can change later while none of its lines left stock", async () => {
      const [a, b, draft] = [await upload(admin.headers, 1), await upload(admin.headers, 2), await upload(admin.headers, 3)];
      assert.ok("id" in a && "id" in b && "id" in draft);
      await invoices.confirmInvoice(admin.headers, { id: a.id, customerId: "yeni", lokasyonId: null, lines: lines(null) });
      await invoices.confirmInvoice(admin.headers, { id: b.id, customerId: "yeni", lokasyonId: lokasyon["Karaköy Mağaza"], lines: lines(core, "1") });
      assert.equal((await invoices.invoiceReview(admin.headers, a.id))?.canChangeLokasyon, true);
      assert.equal((await invoices.invoiceReview(admin.headers, b.id))?.canChangeLokasyon, false);

      await invoices.setInvoiceLokasyon(admin.headers, { id: a.id, lokasyonId: lokasyon["Karaköy Mağaza"] });
      const [moved] = await db.select().from(schema.invoice).where(eq(schema.invoice.id, a.id));
      assert.deepEqual([moved.lokasyonId, moved.stockDocumentId], [lokasyon["Karaköy Mağaza"], null]);
      const [logged] = await db.select().from(schema.activityLog).where(eq(schema.activityLog.action, "duzenlendi"));
      assert.equal(logged.detail, "Lokasyon: seçilmemiş → Karaköy Mağaza");

      await assert.rejects(invoices.setInvoiceLokasyon(admin.headers, { id: b.id, lokasyonId: lokasyon.Yedek }), /stoktan düşülmüş/);
      await assert.rejects(invoices.setInvoiceLokasyon(admin.headers, { id: draft.id, lokasyonId: lokasyon.Yedek }), /onaylı/);
      assert.equal(await stockOf(core), "24.000");
    });

    test("not enough stock refuses the whole confirmation; the invoice stays a draft", async () => {
      const r = await upload(admin.headers, 1);
      assert.ok("id" in r);
      await assert.rejects(
        invoices.confirmInvoice(admin.headers, { id: r.id, customerId: "yeni", lokasyonId: lokasyon["Karaköy Mağaza"], lines: lines(core, "30") }),
        /Yetersiz stok/,
      );
      const [inv] = await db.select().from(schema.invoice);
      assert.equal(inv.status, "taslak");
      assert.equal((await db.select().from(schema.customer)).length, 0);
      assert.equal(await stockOf(core), "25.000");
    });

    test("every line needs a choice, and a stocked line needs a Lokasyon", async () => {
      const r = await upload(admin.headers, 1);
      assert.ok("id" in r);
      await assert.rejects(invoices.confirmInvoice(admin.headers, { id: r.id, customerId: "yeni", lokasyonId: null, lines: [] }), /her satırı/);
      await assert.rejects(invoices.confirmInvoice(admin.headers, { id: r.id, customerId: "yeni", lokasyonId: null, lines: lines(core, "1") }), /Lokasyon/);
    });

    test("an İade puts its lines back into stock and is still not a sale", async () => {
      const { loadSalesSummary } = await import("./finance");
      const r = await upload(admin.headers, 1, { type: "IADE" });
      assert.ok("id" in r);
      await invoices.confirmInvoice(admin.headers, { id: r.id, customerId: "yeni", lokasyonId: lokasyon["Karaköy Mağaza"], lines: lines(core, "2") });
      assert.equal(await stockOf(core), "27.000");
      const [move] = await db.select().from(schema.stockMovement).where(eq(schema.stockMovement.type, "satis_iadesi"));
      assert.equal(move.quantity, "2.000");
      assert.equal((await loadSalesSummary()).total, 0);
    });

    test("a known VKN is matched on upload; another firm can be picked instead, and no Müşteri is added", async () => {
      await confirmed(admin.headers, 1);
      const [known] = await db.select().from(schema.customer);
      const second = await upload(admin.headers, 2);
      assert.ok("id" in second);
      assert.equal((await invoices.invoiceReview(admin.headers, second.id))?.customerMatch.customerId, known.id);

      const other = await upload(admin.headers, 3, { taxId: "5555555555", name: "ÖRNEK ELEKTRONİK SANAYİ A.Ş." });
      assert.ok("id" in other);
      const review = await invoices.invoiceReview(admin.headers, other.id);
      assert.equal(review?.customerMatch.customerId, null);
      assert.deepEqual(review?.customerMatch.suggestions, [known.id], "the similar name is suggested");
      await invoices.confirmInvoice(admin.headers, { id: other.id, customerId: known.id, lokasyonId: null, lines: lines(null) });
      assert.equal((await db.select().from(schema.customer)).length, 1);
      const [inv] = await db.select().from(schema.invoice).where(eq(schema.invoice.id, other.id));
      assert.deepEqual([inv.customerId, inv.stockDocumentId], [known.id, null]);
    });

    test("a line confirmed as a product is matched to it next time", async () => {
      const [other] = await db
        .insert(schema.product)
        .values({ code: "T-X", name: "Özel ürün", category: "Diğer", isTradeGoods: true, isMaterial: false, unit: "adet", showOnSite: false })
        .returning();
      const first = await upload(admin.headers, 1);
      assert.ok("id" in first);
      await invoices.confirmInvoice(admin.headers, { id: first.id, customerId: "yeni", lokasyonId: null, lines: lines(other.id) });
      const second = await upload(admin.headers, 2);
      assert.ok("id" in second);
      assert.equal((await invoices.invoiceReview(admin.headers, second.id))?.lines[0].productId, other.id);
    });

    test("a confirmed invoice that moved stock can't be archived; a draft can", async () => {
      const { archiveInvoice } = await import("./archive");
      const r = await upload(admin.headers, 1);
      const draft = await upload(admin.headers, 2);
      assert.ok("id" in r && "id" in draft);
      await invoices.confirmInvoice(admin.headers, { id: r.id, customerId: "yeni", lokasyonId: lokasyon["Karaköy Mağaza"], lines: lines(core, "1") });
      await assert.rejects(archiveInvoice(admin.headers, { id: r.id, reason: "yanlış" }), /arşivlenemez/);
      await archiveInvoice(admin.headers, { id: draft.id, reason: "iptal edildi" });
    });

    test("uploading an older invoice again keeps its PDF", async () => {
      const r = await upload(admin.headers, 1);
      assert.ok("id" in r);
      assert.equal(await invoices.invoicePdf(admin.headers, r.id), null);
      const again = await invoices.importInvoiceText(admin.headers, { ...file(1), bytes: new Uint8Array([1, 2]) });
      assert.deepEqual("id" in again && [again.status, again.pdfAdded], ["tekrar", true]);
      const thirdTime = await invoices.importInvoiceText(admin.headers, { ...file(1), bytes: new Uint8Array([1, 2]) });
      assert.deepEqual("id" in thirdTime && [thirdTime.status, thirdTime.pdfAdded], ["tekrar", false], "a plain repeat adds nothing");
      assert.deepEqual([...(await invoices.invoicePdf(admin.headers, r.id))!.bytes], [1, 2]);
    });

    test("confirming needs the Finans paneli with edit rights", async () => {
      const { Forbidden } = await import("./guard");
      const r = await upload(admin.headers, 1);
      assert.ok("id" in r);
      const viewer = await signedInAs(["admin"]);
      await db.insert(schema.userPanel).values({ userId: viewer.user.id, panel: "finans", level: "gorur" });
      await assert.rejects(
        invoices.confirmInvoice(viewer.headers, { id: r.id, customerId: "yeni", lokasyonId: lokasyon["Karaköy Mağaza"], lines: lines(core, "1") }),
        Forbidden,
      );
    });

    test("deleting a draft removes it with its lines and PDF; deleting a confirmed one puts its stock back", async () => {
      const draft = await invoices.importInvoiceText(admin.headers, { ...file(1), bytes: new Uint8Array([1]) });
      const done = await upload(admin.headers, 2);
      assert.ok("id" in draft && "id" in done);
      await invoices.confirmInvoice(admin.headers, { id: done.id, customerId: "yeni", lokasyonId: lokasyon["Karaköy Mağaza"], lines: lines(core, "10") });
      assert.equal(await stockOf(core), "15.000");

      await invoices.deleteInvoice(admin.headers, draft.id);
      await invoices.deleteInvoice(admin.headers, done.id);
      assert.equal((await db.select().from(schema.invoice)).length, 0);
      assert.equal((await db.select().from(schema.invoiceLine)).length, 0);
      assert.equal((await db.select().from(schema.invoiceFile)).length, 0);
      assert.equal(await stockOf(core), "25.000");
      const logged = await db.select().from(schema.activityLog).where(eq(schema.activityLog.action, "silindi"));
      assert.equal(logged.length, 2);
    });

    test("a line built from materials takes them as üretim tüketimi and saves the product's reçete for next time", async () => {
      const [trafo, wire, bobbin] = await db
        .insert(schema.product)
        .values([
          { code: "T-TRAFO", name: "Bakır sargılı trafo", category: "Özel trafo", isTradeGoods: true, isMaterial: false, unit: "adet", showOnSite: false },
          { code: "T-TEL", name: "Bakır tel", category: "Malzeme", isTradeGoods: false, isMaterial: true, unit: "kg", showOnSite: false },
          { code: "T-KARKAS", name: "Karkas", category: "Malzeme", isTradeGoods: false, isMaterial: true, unit: "adet", showOnSite: false },
        ])
        .returning();
      const { recordReceipt } = await import("./receipts");
      const atelier = lokasyon["Çekmeköy İmalathane"];
      await recordReceipt(admin.headers, {
        supplier: "Test",
        reference: "T-2",
        lokasyonId: atelier,
        lines: [
          { productId: wire.id, quantity: "100" },
          { productId: bobbin.id, quantity: "100" },
        ],
        idempotencyKey: crypto.randomUUID(),
      });
      const r = await upload(admin.headers, 1);
      assert.ok("id" in r);
      await invoices.confirmInvoice(admin.headers, {
        id: r.id,
        customerId: "yeni",
        lokasyonId: null,
        materialsLokasyonId: atelier,
        lines: [{ seq: 1, productId: trafo.id, stockQuantity: null, components: [{ productId: wire.id, quantity: "2,5" }, { productId: bobbin.id, quantity: "10" }] }],
      });
      const moves = await db.select().from(schema.stockMovement).where(eq(schema.stockMovement.type, "uretim_tuketimi"));
      assert.deepEqual(moves.map((m) => [m.productId, m.lokasyonId, m.quantity]).sort(), [[wire.id, atelier, "-2.500"], [bobbin.id, atelier, "-10.000"]].sort());
      const recipe = await db.select().from(schema.productComponent);
      assert.deepEqual(recipe.map((c) => [c.componentId, c.quantity]).sort(), [[wire.id, "0.250"], [bobbin.id, "1.000"]].sort(), "per unit of a 10-adet line");

      const next = await upload(admin.headers, 2);
      assert.ok("id" in next);
      const review = await invoices.invoiceReview(admin.headers, next.id);
      assert.equal(review?.lines[0].productId, trafo.id, "learned from the first confirmation");
      assert.equal(review?.recipes[trafo.id].length, 2);
    });

    test("a confirmed built line shows what its materials and işçilik cost, and each material's stock-out its own cost", async () => {
      const [trafo, wire, bobbin] = await db
        .insert(schema.product)
        .values([
          { code: "T-TRAFO", name: "Bakır sargılı trafo", category: "Özel trafo", isTradeGoods: true, isMaterial: false, unit: "adet", showOnSite: false },
          { code: "T-TEL", name: "Bakır tel", category: "Malzeme", isTradeGoods: false, isMaterial: true, unit: "kg", showOnSite: false },
          { code: "T-KARKAS", name: "Karkas", category: "Malzeme", isTradeGoods: false, isMaterial: true, unit: "adet", showOnSite: false },
        ])
        .returning();
      const priced = { purchaseCurrency: "TRY" as const, saleCurrency: "TRY" as const, updatedBy: admin.user.id };
      await db.insert(schema.productPrice).values([
        { productId: wire.id, purchasePrice: "100", ...priced },
        { productId: bobbin.id, purchasePrice: "5", ...priced },
      ]);
      await db.insert(schema.productLabor).values({ productId: trafo.id, cost: "4", updatedBy: admin.user.id });
      const { recordReceipt } = await import("./receipts");
      const atelier = lokasyon["Çekmeköy İmalathane"];
      await recordReceipt(admin.headers, {
        supplier: "Test",
        reference: "T-3",
        lokasyonId: atelier,
        lines: [
          { productId: wire.id, quantity: "100" },
          { productId: bobbin.id, quantity: "100" },
        ],
        idempotencyKey: crypto.randomUUID(),
      });
      const r = await upload(admin.headers, 1);
      assert.ok("id" in r);
      await invoices.confirmInvoice(admin.headers, {
        id: r.id,
        customerId: "yeni",
        lokasyonId: null,
        materialsLokasyonId: atelier,
        lines: [{ seq: 1, productId: trafo.id, stockQuantity: null, components: [{ productId: wire.id, quantity: "2,5" }, { productId: bobbin.id, quantity: "10" }] }],
      });

      const review = await invoices.invoiceReview(admin.headers, r.id);
      assert.deepEqual(review?.lines[0].profit, { cost: 2.5 * 100 + 10 * 5, labor: 10 * 4 }, "a 10-adet line");

      const { movementPrices } = await import("./stock-out-report");
      const { loadActor } = await import("./guard");
      const moves = await db
        .select({ id: schema.stockMovement.id, type: schema.stockMovement.type, quantity: schema.stockMovement.quantity, productId: schema.stockMovement.productId, documentId: schema.stockMovement.documentId, documentKind: schema.stockDocument.kind })
        .from(schema.stockMovement)
        .innerJoin(schema.stockDocument, eq(schema.stockDocument.id, schema.stockMovement.documentId))
        .where(eq(schema.stockMovement.type, "uretim_tuketimi"));
      const values = await movementPrices(await loadActor(admin.headers), moves);
      const wireMove = values![moves.find((m) => m.productId === wire.id)!.id];
      const bobbinMove = values![moves.find((m) => m.productId === bobbin.id)!.id];
      assert.deepEqual([wireMove.total, wireMove.unit, wireMove.cost], [250, 100, true]);
      assert.equal(bobbinMove.total, 50);
      assert.equal(wireMove.sale, Number(review!.lines[0].amount), "the trafo's sale rides along");
      assert.equal(wireMove.key, bobbinMove.key, "under one key, so it is counted once");
    });

    test("a confirmed sale's materials and hours can be corrected: only what changed moves stock", async () => {
      const [trafo, wire, bobbin] = await db
        .insert(schema.product)
        .values([
          { code: "T-TRAFO", name: "Bakır sargılı trafo", category: "Özel trafo", isTradeGoods: true, isMaterial: false, unit: "adet", showOnSite: false },
          { code: "T-TEL", name: "Bakır tel", category: "Malzeme", isTradeGoods: false, isMaterial: true, unit: "kg", showOnSite: false },
          { code: "T-KARKAS", name: "Karkas", category: "Malzeme", isTradeGoods: false, isMaterial: true, unit: "adet", showOnSite: false },
        ])
        .returning();
      const priced = { purchaseCurrency: "TRY" as const, saleCurrency: "TRY" as const, updatedBy: admin.user.id };
      await db.insert(schema.productPrice).values([
        { productId: wire.id, purchasePrice: "100", ...priced },
        { productId: bobbin.id, purchasePrice: "5", ...priced },
      ]);
      const { recordReceipt } = await import("./receipts");
      const { saveHourlyRate } = await import("./quote");
      await saveHourlyRate(admin.headers, "300");
      const atelier = lokasyon["Çekmeköy İmalathane"];
      const inAtelier = async (p: { id: string }) => (await db.select().from(schema.stock)).find((s) => s.productId === p.id && s.lokasyonId === atelier)?.physical;
      await recordReceipt(admin.headers, { supplier: "Test", reference: "T-4", lokasyonId: atelier, lines: [{ productId: wire.id, quantity: "100" }, { productId: bobbin.id, quantity: "100" }], idempotencyKey: crypto.randomUUID() });
      const r = await upload(admin.headers, 1);
      assert.ok("id" in r);
      // The copper was forgotten when the invoice was confirmed.
      await invoices.confirmInvoice(admin.headers, { id: r.id, customerId: "yeni", lokasyonId: null, materialsLokasyonId: atelier, lines: [{ seq: 1, productId: trafo.id, stockQuantity: null, components: [{ productId: bobbin.id, quantity: "10" }] }] });

      const result = await invoices.correctInvoiceMaterials(admin.headers, {
        id: r.id,
        materialsLokasyonId: null,
        lines: [{ seq: 1, components: [{ productId: bobbin.id, quantity: "10" }, { productId: wire.id, quantity: "2,5" }], laborHours: "2" }],
      });
      assert.deepEqual(result, { posted: 1, reversed: 0 }, "the karkas movement stays; only the copper goes out");
      assert.equal(await inAtelier(wire), "97.500");
      assert.equal(await inAtelier(bobbin), "90.000");
      const review = await invoices.invoiceReview(admin.headers, r.id);
      assert.deepEqual(review?.lines[0].profit, { cost: 2.5 * 100 + 10 * 5, labor: 2 * 300 }, "2 hours at 300 TL");
      const [labor] = await db.select().from(schema.productLabor);
      assert.equal(labor.minutes, "12.000", "2 hours for 10 adet is 12 minutes each, remembered for the trafo");

      // Less copper than first typed: the wrong movement comes back, the right one goes out.
      const again = await invoices.correctInvoiceMaterials(admin.headers, { id: r.id, materialsLokasyonId: null, lines: [{ seq: 1, components: [{ productId: bobbin.id, quantity: "10" }, { productId: wire.id, quantity: "2" }], laborHours: "" }] });
      assert.deepEqual(again, { posted: 1, reversed: 1 });
      assert.equal(await inAtelier(wire), "98.000");

      const { movementPrices } = await import("./stock-out-report");
      const { loadActor } = await import("./guard");
      const moves = await db
        .select({ id: schema.stockMovement.id, type: schema.stockMovement.type, quantity: schema.stockMovement.quantity, productId: schema.stockMovement.productId, documentId: schema.stockMovement.documentId, documentKind: schema.stockDocument.kind })
        .from(schema.stockMovement)
        .innerJoin(schema.stockDocument, eq(schema.stockDocument.id, schema.stockMovement.documentId))
        .where(eq(schema.stockMovement.type, "uretim_tuketimi"));
      const values = await movementPrices(await loadActor(admin.headers), moves);
      const copper = moves.find((m) => m.productId === wire.id && m.quantity === "-2.000")!;
      assert.equal(values![copper.id].total, 200, "the corrected movement is still priced as this sale's material");
      assert.equal(values![copper.id].sale, Number(review!.lines[0].amount));

      await invoices.deleteInvoice(admin.headers, r.id);
      assert.equal(await inAtelier(wire), "100.000", "deleting the sale brings back corrected materials too");
      assert.equal(await inAtelier(bobbin), "100.000");
    });

    test("an edited quantity or price recomputes the line and the invoice totals", async () => {
      const { loadSalesSummary } = await import("./finance");
      const r = await upload(admin.headers, 1);
      assert.ok("id" in r);
      await invoices.confirmInvoice(admin.headers, { id: r.id, customerId: "yeni", lokasyonId: null, lines: [{ seq: 1, productId: null, stockQuantity: null, quantity: "5", unitPrice: "90,5" }] });
      const [line] = await db.select().from(schema.invoiceLine);
      assert.deepEqual([line.quantity, line.unitPrice, line.amount], ["5.000", "90.5000", "452.50"]);
      const [inv] = await db.select().from(schema.invoice);
      assert.deepEqual([inv.netAmount, inv.totalAmount], ["452.50", "452.50"]);
      assert.equal((await loadSalesSummary()).total, 452.5);
    });

    test("a proforma gets its own number and is confirmed as delivered without a PDF, taking its stock", async () => {
      const proforma = { ...manualSample, issuedOn: "2025-04-07", kdvRate: 0, proforma: true, lines: [{ description: "FERRİT NÜVE", quantity: "10", unit: "Adet", unitPrice: "100", productId: core, stockQuantity: "10" }] };
      const id = await invoices.createManualInvoice(admin.headers, proforma);
      await invoices.createManualInvoice(admin.headers, proforma);
      const numbers = (await db.select().from(schema.invoice)).map((r) => [r.number, r.scenario]).sort();
      assert.deepEqual(numbers, [["PRF-2025-0001", "PROFORMA"], ["PRF-2025-0002", "PROFORMA"]]);
      await invoices.confirmInvoice(admin.headers, { id, customerId: "yeni", lokasyonId: lokasyon["Karaköy Mağaza"], lines: lines(core, "10") });
      assert.equal(await stockOf(core), "15.000");
    });

    test("an uploaded e-Fatura attached to its proforma becomes it: one sale, its stock taken once, its payments kept", async () => {
      const id = await invoices.createManualInvoice(admin.headers, { ...manualSample, kdvRate: 0, proforma: true, lines: [{ description: "FERRİT NÜVE", quantity: "10", unit: "Adet", unitPrice: "100", productId: core, stockQuantity: "10" }] });
      await invoices.confirmInvoice(admin.headers, { id, customerId: "yeni", lokasyonId: lokasyon["Karaköy Mağaza"], lines: lines(core, "10") });
      const { addPayment } = await import("./payments");
      await addPayment(admin.headers, id, { paidOn: "2025-04-08", amount: "400", method: "havale", note: "" });
      const uploaded = await invoices.importInvoiceText(admin.headers, { ...file(21), bytes: new Uint8Array([7]) });
      assert.ok("id" in uploaded);
      await invoices.attachToProforma(admin.headers, uploaded.id, id);
      const rows = await db.select().from(schema.invoice);
      assert.deepEqual(rows.map((r) => [r.id, r.number, r.scenario, r.status, r.ettn]), [[id, "AAA2025000000021", "TEMELFATURA", "onaylandi", ettn(21)]]);
      assert.equal(await stockOf(core), "15.000", "the stock went out once, with the proforma");
      assert.equal((await db.select().from(schema.payment)).length, 1);
      assert.ok((await db.select().from(schema.invoiceFile)).some((f) => f.invoiceId === id), "the PDF moved to the proforma");
    });

    test("an e-Fatura whose totals differ from the proforma is not attached", async () => {
      const id = await invoices.createManualInvoice(admin.headers, { ...manualSample, kdvRate: 0, proforma: true, lines: [{ description: "KARGO", quantity: "1", unit: "Adet", unitPrice: "50", productId: null }] });
      const uploaded = await invoices.importInvoiceText(admin.headers, file(22));
      assert.ok("id" in uploaded);
      await assert.rejects(invoices.attachToProforma(admin.headers, uploaded.id, id), /tutmuyor/);
    });

    test("a manual invoice typed with KDV-included prices is stored without KDV; %0 has no KDV", async () => {
      await invoices.createManualInvoice(admin.headers, { ...manualSample, number: "AAA2025000000011", kdvRate: 20, pricesIncludeKdv: true, lines: [{ ...manualSample.lines[0], quantity: "10", unitPrice: "120" }] });
      await invoices.createManualInvoice(admin.headers, { ...manualSample, number: "AAA2025000000012", kdvRate: 0, lines: [{ ...manualSample.lines[0], quantity: "10", unitPrice: "100" }] });
      const rows = await db.select().from(schema.invoice).orderBy(schema.invoice.number);
      assert.deepEqual(rows.map((r) => [r.number, r.netAmount, r.totalAmount]), [["AAA2025000000011", "1000.00", "1200.00"], ["AAA2025000000012", "1000.00", "1000.00"]]);
      const [line] = await db.select().from(schema.invoiceLine).where(eq(schema.invoiceLine.invoiceId, rows[0].id));
      assert.deepEqual([line.unitPrice, line.amount], ["100.0000", "1000.00"]);
    });

    test("a manual invoice waits for its PDF; uploading the PDF with its number joins it and keeps the picked products", async () => {
      const id = await invoices.createManualInvoice(admin.headers, {
        number: "AAA2025000000007",
        issuedOn: "2025-04-07",
        type: "SATIS",
        scenario: "TEMELFATURA",
        kdvRate: 20,
        customerId: null,
        buyer: { name: "ÖRNEK ELEKTRONİK LİMİTED ŞİRKETİ", taxId: "1234567890" },
        lines: [{ description: "FERRİT NÜVE", quantity: "10", unit: "Adet", unitPrice: "100", productId: core, stockQuantity: "10" }],
      });
      const [manual] = await db.select().from(schema.invoice);
      assert.deepEqual([manual.ettn, manual.netAmount, manual.totalAmount], [null, "1000.00", "1200.00"]);
      await assert.rejects(invoices.confirmInvoice(admin.headers, { id, customerId: "yeni", lokasyonId: null, lines: lines(core) }), /PDF/);
      await assert.rejects(invoices.createManualInvoice(admin.headers, { ...manualSample, number: "AAA2025000000007" }), /zaten var/);

      const r = await invoices.importInvoiceText(admin.headers, { ...file(7), bytes: new Uint8Array([9]) });
      assert.deepEqual("id" in r && [r.status, r.id], ["eklendi", id]);
      const [joined] = await db.select().from(schema.invoice);
      assert.deepEqual([joined.ettn, joined.fileName], [ettn(7), "fatura-7.pdf"]);
      const review = await invoices.invoiceReview(admin.headers, id);
      assert.deepEqual([review?.lines[0].productId, review?.lines[0].stockQuantity], [core, "10.000"], "the stock choice made by hand is kept");
      await invoices.confirmInvoice(admin.headers, { id, customerId: "yeni", lokasyonId: lokasyon["Karaköy Mağaza"], lines: lines(core, "10") });
      assert.equal(await stockOf(core), "15.000");
    });
  });
});

describe("invoice matching", () => {
  const buyer = { name: "ÖRNEK ELEKTRONİK SANAYİ A.Ş.", taxId: "1111111111", taxIdType: "VKN" as const, city: "", district: "", email: null };
  test("a Müşteri with the same VKN is the match; otherwise similar names are suggested, best first", () => {
    const customers = [
      { id: "a", name: "BAŞKA FİRMA LTD ŞTİ", taxId: "2" },
      { id: "b", name: "ÖRNEK ELEKTRONİK LİMİTED ŞİRKETİ", taxId: "3" },
      { id: "c", name: "ÖRNEK MAKİNA A.Ş.", taxId: "4" },
    ];
    assert.deepEqual(matchCustomer(buyer, [...customers, { id: "d", name: "Eski ad", taxId: "1111111111" }]), { customerId: "d", suggestions: [] });
    assert.deepEqual(matchCustomer(buyer, customers), { customerId: null, suggestions: ["b", "c"] });
  });

  const products = prepareProducts([
    { id: "ee25", code: "ART-0001", name: "EE 25 Ferrit Nüve", manufacturerCode: "EE25" },
    { id: "ee30", code: "ART-0002", name: "EE 30 Ferrit Nüve", manufacturerCode: "EE30" },
    { id: "rod", code: "ART-9.8FT", name: "ROD 5 x 20", manufacturerCode: null },
  ]);
  test("our ART code written on the line wins over everything else", () => {
    assert.equal(matchProduct("BAKIR SARGILI BOBİN(ART- 9.8FT)", products, new Map([["BAKIR SARGILI BOBİN(ART-9.8FT)", "ee25"]])).productId, "rod");
    assert.equal(matchProduct("FERRİTNUVE(EE25) ART-0002", products, new Map()).productId, "ee30");
    assert.equal(matchProduct("FERRİTNUVE(ART-000)", products, new Map()).productId, null, "a partial code is no match");
    assert.equal(
      matchProduct("BAKIR SARGILI TRAFO(ART- 0020SP)", products, new Map([["BAKIR SARGILI TRAFO(ART-0020SP)", "ee25"]])).productId,
      null,
      "a code we don't have is never guessed, not even from an earlier confirmation",
    );
  });
  test("a product is picked from a manufacturer code, a covering name or an earlier confirmation", () => {
    assert.equal(matchProduct("FERRİTNUVE(EE25)", products, new Map()).productId, "ee25");
    assert.equal(matchProduct("ROD 5X20 FERRİT", products, new Map()).productId, "rod");
    assert.equal(matchProduct("ÖZEL SARGI", products, new Map([["ÖZEL SARGI", "rod"]])).productId, "rod");
  });
  test("when unsure nothing is picked, but the closest products are listed first", () => {
    const m = matchProduct("FERRİT NÜVE", products, new Map());
    assert.equal(m.productId, null);
    assert.deepEqual(m.suggestions.slice(0, 2).sort(), ["ee25", "ee30"]);
  });
});
