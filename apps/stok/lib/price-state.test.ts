import assert from "node:assert/strict";
import { test } from "node:test";
import { missingSalePrice, priceState } from "./stock-value";

const p = (purchasePrice: string | null, a: string | null, b: string | null, c: string | null) => ({ purchasePrice, salePriceA: a, salePrice: b, salePriceC: c });

test("a product's price state, as the Ürünler Fiyat filter shows it", () => {
  assert.equal(priceState(undefined), "yok");
  assert.equal(priceState(p(null, null, null, null)), "yok");
  assert.equal(priceState(p("10", "12", "14", "16")), "tamam");
  assert.equal(priceState(p("10", null, null, null)), "satis_eksik");
  assert.equal(priceState(p("10", "12", "14", null)), "satis_eksik", "C missing is still incomplete");
  assert.equal(priceState(p(null, "12", "14", "16")), "alis_eksik");
  assert.equal(priceState(p(null, "12", null, null)), "yok", "no alış and an incomplete sale price counts as no price");
});

test("Fiyatı eksik counts the products the link filters to: no price or an incomplete sale price", () => {
  const prices = new Map([
    ["tamam", p("10", "12", "14", "16")],
    ["satis", p("10", "12", null, "16")],
    ["alis", p(null, "12", "14", "16")],
  ]);
  assert.equal(missingSalePrice(["tamam", "satis", "alis", "hic"], prices), 2);
});
