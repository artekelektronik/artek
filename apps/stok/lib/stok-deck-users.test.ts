import assert from "node:assert/strict";
import { after, before, beforeEach, describe, test } from "node:test";
import { lokasyonIdsByName, openTestDatabase, resetTestDatabase, signedInAs, skipWithoutDatabase } from "./test-database";
import { addDays, istanbulDate, istanbulTimeOn } from "./time";

describe("Kimler kullandı", { skip: skipWithoutDatabase }, () => {
  let db: Awaited<ReturnType<typeof openTestDatabase>>;
  let schema: typeof import("../db/schema");
  let users: typeof import("./stok-deck-users");
  let owner: Awaited<ReturnType<typeof signedInAs>>;
  let places: Awaited<ReturnType<typeof lokasyonIdsByName>>;
  const today = istanbulDate(new Date());

  before(async () => {
    db = await openTestDatabase();
    schema = await import("../db/schema");
    users = await import("./stok-deck-users");
    places = await lokasyonIdsByName();
  });
  beforeEach(async () => {
    await resetTestDatabase();
    owner = await signedInAs(["admin"]);
  });
  after(() => db.$client.end());

  let n = 0;
  // A stock exit; with a customer, the document is a confirmed invoice's.
  async function exit(productId: string, type: "satis_teslimati" | "uretim_tuketimi", quantity: number, day: string, customer?: { id: string; name: string }) {
    const [doc] = await db.insert(schema.stockDocument).values({ kind: customer ? "fatura" : "stok_cikisi", lokasyonId: places["Çekmeköy İmalathane"], userId: owner.user.id, idempotencyKey: `u-${n++}`, createdAt: istanbulTimeOn(day, "10:00:00") }).returning();
    await db.insert(schema.stockMovement).values({ documentId: doc.id, productId, lokasyonId: places["Çekmeköy İmalathane"], type, quantity: String(-quantity), unit: "adet", userId: owner.user.id, createdAt: istanbulTimeOn(day, "10:00:00") });
    if (customer) {
      const [inv] = await db
        .insert(schema.invoice)
        .values({ number: `TST${n}`, issuedOn: day, scenario: "EARSIVFATURA", type: "SATIS", status: "onaylandi", buyer: { name: customer.name, taxId: "1", taxIdType: "VKN", city: "", district: "", email: null }, customerId: customer.id, netAmount: String(quantity * 10), totalAmount: String(quantity * 12), uploadedBy: owner.user.id, stockDocumentId: doc.id, confirmedAt: new Date(), confirmedBy: owner.user.id })
        .returning();
      await db.insert(schema.invoiceLine).values({ invoiceId: inv.id, seq: 1, description: "EE 12.5", productName: "EE 12.5", productGroup: "Ferrit nüve", quantity: String(quantity), unit: "adet", unitPrice: "10", amount: String(quantity * 10), productId, stockQuantity: String(quantity) });
    }
  }

  test("groups the last 90 days' exits by Müşteri and production, most units first; amounts only with Finans", async () => {
    const [p] = await db.insert(schema.product).values({ code: "ART-EE125", name: "EE 12.5", category: "Ferrit nüve", isTradeGoods: true, isMaterial: true, unit: "adet", showOnSite: false }).returning();
    const [pano] = await db.insert(schema.customer).values({ taxId: "3000000001", taxIdType: "VKN", name: "PANO SAN. A.Ş." }).returning();
    const [guc] = await db.insert(schema.customer).values({ taxId: "3000000002", taxIdType: "VKN", name: "GÜÇ KAYNAĞI LTD" }).returning();
    await exit(p.id, "satis_teslimati", 100, addDays(today, -40), pano);
    await exit(p.id, "satis_teslimati", 150, addDays(today, -5), pano);
    await exit(p.id, "satis_teslimati", 80, addDays(today, -20), guc);
    await exit(p.id, "uretim_tuketimi", 60, addDays(today, -3));
    await exit(p.id, "satis_teslimati", 999, addDays(today, -100), guc); // too old for the pace

    const v = await users.productUsers(owner.headers, p.id);
    assert.equal(v.product.name, "EE 12.5");
    assert.equal(v.finance, false);
    assert.equal(v.totalUnits, 390);
    assert.deepEqual(
      v.rows.map((r) => [r.name, r.kind, r.units, r.times, r.lastOn, r.amountTl]),
      [
        ["PANO SAN. A.Ş.", "satis", 250, 2, addDays(today, -5), null],
        ["GÜÇ KAYNAĞI LTD", "satis", 80, 1, addDays(today, -20), null],
        ["Üretim (faturasız çıkış)", "uretim", 60, 1, addDays(today, -3), null],
      ],
    );

    await db.insert(schema.userPanel).values({ userId: owner.user.id, panel: "finans", level: "gorur" });
    const f = await users.productUsers(owner.headers, p.id);
    assert.equal(f.finance, true);
    assert.equal(f.rows[0].amountTl, 2500); // the invoice lines, KDV hariç
    assert.equal(f.rows[2].amountTl, null); // a hand-made exit with no price on record: no amount, not 0 TL
  });
});
