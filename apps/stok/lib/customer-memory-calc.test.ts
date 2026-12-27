import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { gapsOf, halOf, known, ledeSentence, monthReturns, pickQuestion, rhythm, rhythmText, story, suggestion, type Gap } from "./customer-memory-calc";

const facts = (days: string[], extra: Partial<Parameters<typeof halOf>[0]> = {}) => ({ days, status: "aranacak" as const, nextFollowUpOn: null, openCard: false, ...extra });

describe("ritim", () => {
  test("üç sipariş gününden ortalama aralık; iki gün yetmez; aynı gün tek sipariştir", () => {
    assert.equal(rhythm(["2026-09-01", "2026-10-16", "2026-11-30"]), 45);
    assert.equal(rhythm(["2026-09-01", "2026-11-30"]), null);
    assert.equal(rhythm(["2026-09-01", "2026-09-01", "2026-11-30"]), null);
  });
  test("insanın dediği gibi", () => {
    assert.equal(rhythmText(7), "haftada bir");
    assert.equal(rhythmText(40), "40 günde bir");
    assert.equal(rhythmText(95), "3 ayda bir");
    assert.equal(rhythmText(400), "yılda bir");
  });
});

describe("hal", () => {
  test("düzenli firma ritminin 1,5 katını geçince soğuyor", () => {
    const days = ["2026-08-01", "2026-09-10", "2026-10-20"]; // 40-day rhythm → limit 60
    assert.equal(halOf(facts(days), "2026-12-19").hal, "duzenli"); // day 60
    const s = halOf(facts(days), "2026-12-20"); // day 61
    assert.equal(s.hal, "soguyor");
    assert.equal(s.reason, "61 gün > 40 × 1,5");
  });
  test("yılda bir alan firma 200 gün sonra soğumaz", () => {
    assert.equal(halOf(facts(["2024-06-01", "2025-06-01", "2026-06-01"]), "2026-12-18").hal, "duzenli");
  });
  test("bir-iki kez alan soğumaz; 6 ay dolunca sebebi değişir", () => {
    assert.equal(halOf(facts(["2026-05-01"]), "2026-12-27").reason, "tek alım, 6 ay doldu");
    assert.equal(halOf(facts(["2026-05-01", "2026-10-01"]), "2026-12-27").reason, "iki alım, ritmi yok");
    assert.equal(halOf(facts(["2026-05-01", "2026-10-01"]), "2026-12-27").hal, "seyrek");
  });
  test("takip günü gelen ya da destede kartı olan firma tekrar aranmalı; kapanmış durumda takip sayılmaz", () => {
    const days = ["2026-08-01", "2026-09-10", "2026-10-20"];
    assert.equal(halOf(facts(days, { nextFollowUpOn: "2026-12-27" }), "2026-12-27").hal, "aranmali");
    assert.equal(halOf(facts(days, { nextFollowUpOn: "2026-12-28" }), "2026-12-27").hal, "soguyor");
    assert.equal(halOf(facts(days, { nextFollowUpOn: "2026-12-01", status: "kapandi" }), "2026-12-27").hal, "soguyor");
    assert.equal(halOf(facts([], { openCard: true }), "2026-12-27").hal, "almadi"); // no invoice stays almadi
    assert.equal(halOf(facts(["2026-05-01"], { openCard: true }), "2026-12-27").reason, "destede kartı var");
  });
});

describe("hikâye", () => {
  test("soğuyan firma: kaç kez, ne, ritim, son alım, kaç gündür yok, tutar, son konuşma", () => {
    const days = ["2026-08-01", "2026-09-10", "2026-10-20"];
    const s = halOf(facts(days), "2026-12-20");
    const text = story({ ...facts(days), city: "İstanbul", topProduct: "ETD49 nüve", groups: [], sales: 186_000, lastTalk: { on: "2026-10-27", text: "Yeni UPS projesi başlıyor" } }, s, "2026-12-20");
    assert.equal(text, 'İstanbul. 3 kez aldı, ETD49 nüve; 40 günde bir gelirdi, en son 20 Ekim; 61 gündür yok. Toplam 186 bin TL. Son konuşma 27 Ekim: "Yeni UPS projesi başlıyor"');
  });
  test("Finans yetkisi yoksa tutar yok; hiç konuşulmamışsa söylenir", () => {
    const s = halOf(facts(["2026-05-01"]), "2026-12-27");
    assert.equal(story({ ...facts(["2026-05-01"]), city: "", topProduct: "", groups: ["Toroid"], sales: null, lastTalk: null }, s, "2026-12-27"), "Bir kez aldı, Toroid, en son 1 Mayıs; ritmi yok. Daha önce hiç yazılmadı ya da aranmadı.");
  });
});

describe("boşluklar", () => {
  const firm = { contactName: null, about: "UPS üretiyor", leftReason: null };
  test("üç boşluk; soğuyan firmaya dördüncüsü sorulur; hepsi doluysa tanıdığımız firma", () => {
    assert.deepEqual(gapsOf(firm, null, "duzenli").map((g) => [g.key, g.ok]), [["muhatap", false], ["uretim", true], ["konusma", false]]);
    assert.equal(gapsOf(firm, "2026-12-01", "soguyor").length, 4);
    assert.equal(known(gapsOf({ contactName: "Satın alma", about: "UPS", leftReason: null }, "2026-12-01", "soguyor")), true);
    assert.equal(known(gapsOf(firm, "2026-12-01", "duzenli")), false);
  });
  test("günün sorusu: önce soğuyan, sonra en çok alan; 30 gün dinlenir; son konuşma sorulmaz", () => {
    const g = (ok: boolean): Gap[] => [{ key: "muhatap", label: "", ok, value: null }, { key: "uretim", label: "", ok: true, value: null }, { key: "konusma", label: "", ok: false, value: null }];
    const rows = [
      { id: "big", hal: "duzenli" as const, sales: 900, gaps: g(false), gapAskedOn: null },
      { id: "cool", hal: "soguyor" as const, sales: 10, gaps: g(false), gapAskedOn: "2026-12-10" },
      { id: "full", hal: "soguyor" as const, sales: 50, gaps: g(true), gapAskedOn: null },
    ];
    assert.equal(pickQuestion(rows, "2026-12-27")?.row.id, "big"); // cool rested 17 days ago, full has only "konuşma" open
    assert.equal(pickQuestion(rows, "2027-01-10")?.row.id, "cool");
    assert.equal(pickQuestion(rows, "2027-01-10")?.gap.key, "muhatap");
  });
});

describe("bu ay", () => {
  test("soğuyorken alan geri döndü; ilk faturası olan ilk sipariş; ritminde alan sayılmaz", () => {
    const r = monthReturns(
      [
        { id: "a", name: "Geri", days: ["2026-05-01", "2026-06-10", "2026-07-20", "2026-12-14"] }, // 40-day rhythm, 147 idle before 14 Dec
        { id: "b", name: "İlk", days: ["2026-12-18"] },
        { id: "c", name: "Ritminde", days: ["2026-10-01", "2026-11-01", "2026-12-02"] },
        { id: "d", name: "Tek sefer uzun", days: ["2026-03-01", "2026-12-20"] }, // one-off, 294 idle
        { id: "e", name: "Tek sefer kısa", days: ["2026-10-01", "2026-12-20"] },
      ],
      "2026-12",
    );
    assert.deepEqual(r.returned.map((x) => [x.name, x.on, x.idle]), [["Geri", "2026-12-14", 147], ["Tek sefer uzun", "2026-12-20", 294]]);
    assert.deepEqual(r.first.map((x) => x.name), ["İlk"]);
  });
});

describe("öneri ve cümle", () => {
  test("aynı ürünü alan iki soğuyan firma tek öneri olur; tek firma olmaz", () => {
    const rows = [
      { id: "1", name: "A", hal: "soguyor" as const, topProduct: "ETD49" },
      { id: "2", name: "B", hal: "soguyor" as const, topProduct: "ETD49" },
      { id: "3", name: "C", hal: "soguyor" as const, topProduct: "Toroid" },
      { id: "4", name: "D", hal: "duzenli" as const, topProduct: "ETD49" },
    ];
    assert.deepEqual(suggestion(rows), { product: "ETD49", firms: [{ id: "1", name: "A" }, { id: "2", name: "B" }], coolingCount: 3 });
    assert.equal(suggestion(rows.slice(1)), null);
  });
  test("başlık altı cümle", () => {
    assert.equal(
      ledeSentence({ duzenli: 18, soguyor: 5, seyrek: 21, aranmali: 9, almadi: 11 }, 21, { name: "Örnek Pano", on: "2026-12-14" }),
      "64 firma tanıyoruz; 21 tanesi bu yıl aldı. 18 düzenli alıyor, 5 soğuyor, 21 bir-iki kez aldı, 9 tekrar aranmalı, 11 henüz almadı. En son geri dönen: Örnek Pano, 14 Aralık.",
    );
  });
});
