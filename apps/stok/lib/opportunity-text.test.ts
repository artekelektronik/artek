import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { codeKey, codeMatch, familyByKey, familyMatches, familyOf, firstQuestion, hostOf, makeDraft, researchBrief, safeUrl, sameFirm, firmKey, shareableProduct } from "./opportunity-text";

describe("code matching", () => {
  test("separators and case are ignored, decimals and suffixes are kept", () => {
    assert.equal(codeKey("ETD 49/25/16"), "etd492516");
    assert.equal(codeKey("13,5 mm"), "13.5mm");
    assert.notEqual(codeKey("13 mm"), codeKey("13,5 mm"));
    assert.equal(codeKey("03GENG3U-R"), "03geng3ur");
    assert.notEqual(codeKey("03GENG3U-R"), codeKey("03GENG3E-R"));
  });
  test("a whole token is a code match; a longer code is not", () => {
    assert.equal(codeMatch("Katalogda IH-0342-H kodu görünüyor.", "IH-0342-H"), "kod");
    assert.equal(codeMatch("ih 0342 h listede", "IH-0342-H"), "kod");
    assert.equal(codeMatch("ETD490 nüve", "ETD49"), null);
    assert.equal(codeMatch("Delta 03GENG3E-R listeli", "03GENG3U-R"), null);
  });
  test("the base code before a suffix is a series match, never an exact one", () => {
    assert.equal(codeMatch("Corcom 6ET1-F7003 var", "6ET1"), "seri");
    assert.equal(codeMatch("Corcom 6ET1-F7003 var", "6ET1-F7003"), "kod");
    assert.equal(codeMatch("EE 25", "EE"), null); // too short to mean anything
  });
});

describe("firms and sites", () => {
  test("hosts drop www and paths; only public https sites are accepted", () => {
    assert.equal(hostOf("https://www.Firma001.example/urun/1"), "firma001.example");
    assert.equal(hostOf("firma.example"), "firma.example");
    assert.equal(safeUrl("https://firma.example/urun"), "https://firma.example/urun");
    for (const bad of ["http://firma.example", "https://user:pw@firma.example", "https://firma.example:8443/", "https://10.0.0.1/", "https://stok.localhost/", "https://ferritnuve.com/x", "https://www.ferritnuve.com/x", "not a url", "https://firma.example/ ile boşluk"])
      assert.equal(safeUrl(bad), null, bad);
  });
  test("the same firm is the same name or the same site, subdomains included", () => {
    assert.ok(sameFirm(firmKey("Örnek Elektronik Ltd. Şti.", "https://ornek.example"), firmKey("ÖRNEK ELEKTRONİK", "https://baska.example")));
    assert.ok(sameFirm(firmKey("A", "https://shop.ornek.example"), firmKey("B", "https://ornek.example")));
    assert.ok(!sameFirm(firmKey("Örnek Elektronik", "https://ornek.example"), firmKey("Örnek Enerji", "https://enerji.example")));
  });
});

describe("families, questions and the draft", () => {
  test("families come from the catalogue names", () => {
    assert.equal(familyOf({ name: "ETD 49 25 / 16 - CF139", category: "Ferrit" }).key, "etd");
    assert.equal(familyOf({ name: "6 A EMI Filter", category: "EMI" }).key, "emi");
    assert.equal(familyOf({ name: "Yuvarlak Plastik Kablo Çekirdekleri 7mm", category: "PEM" }).key, "cable");
    assert.equal(familyOf({ name: "T 80 - 26", category: "IRON-POWDER" }).key, "iron");
    assert.equal(familyOf({ name: "ROD 5 x 20", category: "Ferrit" }).key, "rod");
  });
  test("the first question asks what is unknown and the draft promises nothing", () => {
    const q = firstQuestion({ name: "ETD 49/25/16 · CF139", category: "Ferrit" }, null, "olcu");
    assert.match(q, /malzeme ve hava aralığı/);
    assert.match(firstQuestion({ name: "Kablo ferriti · 7mm", category: "PEM" }, null, "aile"), /çap|empedans/);
    assert.match(firstQuestion({ name: "Delta · 03GENG3U-R", category: "EMI" }, null, "uyusmazlik"), /son ek/);
    assert.match(firstQuestion(null, "Özel trafo", "aile", familyByKey("trafo")), /sarılan trafo/);
    assert.match(firstQuestion(null, "Özel bobin", "aile", familyByKey("bobin")), /bobin veya endüktör/);
    assert.ok(familyMatches(familyByKey("trafo"), "Transformatör sarımı yapan firma"));
    assert.ok(!familyMatches(familyByKey("trafo"), "EMI filtre kullanan firma"));
    const draft = makeDraft(q);
    assert.match(draft, /^Merhaba,/);
    assert.ok(draft.includes(q));
    for (const banned of ["fiyat", "stok", "teslim", "eşdeğer"]) assert.ok(!draft.toLocaleLowerCase("tr").includes(banned), banned);
  });
  test("the research brief carries the product, market and target, never the stock code", () => {
    const product = { name: "ETD 49 25 / 16 - CF139", category: "Ferrit", manufacturerCode: "B66367 G000 X187", code: "ART-0023" };
    const text = shareableProduct(product, null);
    const brief = researchBrief(text, familyOf(product), "Almanya", "Distribütörler");
    assert.ok(brief.includes("Almanya pazarında"));
    assert.ok(brief.includes("B66367 G000 X187"));
    assert.ok(brief.includes("Distribütörler"));
    assert.ok(!brief.includes("ART-0023"));
    assert.ok(brief.includes("Firma | https://kaynak.example | Somut gerekçe"));
  });
});
