import assert from "node:assert/strict";
import { describe, test } from "node:test";
import type Anthropic from "@anthropic-ai/sdk";
import { askClaude, type SmartMatchInput } from "./invoice-smart-match";

// Stands in for the Anthropic client: always gives the same answer and keeps the request it got.
const answering = (answer: unknown) => {
  const sent: unknown[] = [];
  const client = {
    beta: {
      messages: {
        create: async (request: unknown) => {
          sent.push(request);
          return { stop_reason: "end_turn", content: [{ type: "text", text: JSON.stringify(answer) }] };
        },
      },
    },
  } as unknown as Anthropic;
  return { client, sent };
};

// Made-up firms and products; no real customer.
const input: SmartMatchInput = {
  buyer: { name: "DENEME ELEKTRİK SANAYİ LTD. ŞTİ.", taxId: "1111111111", taxIdType: "VKN", city: "İSTANBUL", district: "ÜMRANİYE", email: null } as SmartMatchInput["buyer"],
  customers: [{ id: "c1", name: "Deneme Elektrik San. Ltd.", taxId: "2222222222" }],
  lines: [
    { seq: 1, description: "FERRİT NÜVE EE25", unit: "Adet" },
    { seq: 2, description: "BOBİN(ART- 77X)", unit: "Adet" },
    { seq: 3, description: "NAKLİYE", unit: "Adet" },
  ],
  products: [{ id: "p1", code: "ART-EE25", name: "Ferrit nüve EE25", category: "Ferrit", manufacturerCode: null }],
};
const line = (seq: number, fields: Record<string, unknown> = {}) => ({
  seq,
  product_id: null,
  new_product_name: null,
  new_product_code: null,
  new_product_category: null,
  why: `satır ${seq}`,
  ...fields,
});

describe("Claude invoice matching", () => {
  test("keeps known picks and a new product to add", async () => {
    const { client } = answering({
      customer_choice: "c1",
      customer_why: "Aynı firma.",
      lines: [line(1, { product_id: "p1" }), line(2, { new_product_name: "Bobin 77X", new_product_code: "ART-77X", new_product_category: "Bobin" }), line(3)],
    });
    const match = await askClaude(client, input);
    assert.deepEqual(match.customer, { choice: "c1", why: "Aynı firma." });
    assert.deepEqual(
      match.lines.map((l) => [l.seq, l.productId, l.newProduct]),
      [
        [1, "p1", null],
        [2, null, { name: "Bobin 77X", code: "ART-77X", category: "Bobin" }],
        [3, null, null],
      ],
    );
  });

  test("drops ids it wasn't given and lines it wasn't asked about", async () => {
    const { client } = answering({ customer_choice: "c9", customer_why: "?", lines: [line(1, { product_id: "p9" }), line(7, { product_id: "p1" })] });
    const match = await askClaude(client, input);
    assert.equal(match.customer, null);
    assert.deepEqual(match.lines, [{ seq: 1, productId: null, newProduct: null, why: "satır 1" }]);
  });

  test("can ask for a new Müşteri, but not when the Müşteri is already known", async () => {
    const yeni = { customer_choice: "yeni", customer_why: "Adaylar başka firma.", lines: [] };
    assert.deepEqual((await askClaude(answering(yeni).client, input)).customer, { choice: "yeni", why: "Adaylar başka firma." });
    assert.equal((await askClaude(answering(yeni).client, { ...input, customers: null })).customer, null);
  });

  test("a refusal is an error, not an empty match", async () => {
    const client = { beta: { messages: { create: async () => ({ stop_reason: "refusal", content: [] }) } } } as unknown as Anthropic;
    await assert.rejects(askClaude(client, input));
  });
});
