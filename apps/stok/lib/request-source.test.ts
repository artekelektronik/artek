import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { istanbulMonth, monthSummary } from "./request-source";

describe("Talep kaynağı", () => {
  const at = (iso: string) => new Date(iso);

  test("a month's site share counts form requests and 'site' answers, and never the unasked", () => {
    const rows = [
      { channel: "form", source: null, createdAt: at("2026-12-16T19:22:00Z") },
      { channel: "telefon", source: "site", createdAt: at("2026-12-03T08:00:00Z") },
      { channel: "whatsapp", source: "eski-musteri", createdAt: at("2026-12-10T08:00:00Z") },
      { channel: "telefon", source: null, createdAt: at("2026-12-11T08:00:00Z") }, // nobody asked yet
      { channel: "eposta", source: "tavsiye", createdAt: at("2026-11-28T08:00:00Z") }, // last month
    ];
    const december = monthSummary(rows, "2026-12");
    assert.equal(december.total, 4);
    assert.equal(december.fromSite, 2);
    assert.equal(december.unasked, 1);
    assert.equal(december.siteShare, 50);
    assert.deepEqual(december.bySource, { site: 2, "eski-musteri": 1 });
    assert.equal(monthSummary(rows, "2026-11").siteShare, 0);
    assert.equal(monthSummary(rows, "2026-10").siteShare, null);
  });

  test("months are counted in Istanbul time, so a request just before midnight UTC belongs to the next day's month", () => {
    assert.equal(istanbulMonth(at("2026-11-30T22:30:00Z")), "2026-12");
    assert.equal(istanbulMonth(at("2026-11-30T20:30:00Z")), "2026-11");
  });
});
