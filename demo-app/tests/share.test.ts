import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { seedState } from "../src/core/data.ts";
import { decodeShare, encodeShare, shareUrl } from "../src/core/share.ts";

describe("share link", () => {
  it("carries the confirmed skills", () => {
    const token = encodeShare(seedState);
    const back = decodeShare(token);
    assert.ok(back);
    assert.equal(back.name, "Mariam Al Hosani");
    assert.equal(back.skills.length, 2);
    assert.equal(back.skills[0].skill, "Crowd flow");
    assert.equal(back.skills[0].supervisorName, "Fatima Al Ketbi");
    assert.match(back.number, /^SHA-/);
  });

  it("sends only the worker's confirmed skills", () => {
    const token = encodeShare(seedState);
    const back = decodeShare(token);
    assert.ok(back);
    // The two pending requests belong to Hamad and Shamma.
    assert.ok(back.skills.every((s) => s.statement.length > 0));
    assert.equal(back.skills.some((s) => s.skill === "Guest welcome"), false);
  });

  it("refuses a broken token", () => {
    assert.equal(decodeShare("not-a-token"), null);
    assert.equal(decodeShare(""), null);
    assert.equal(decodeShare(null), null);
    assert.equal(decodeShare("eyJ2IjoyfQ"), null);
  });

  it("keeps the page address and the route", () => {
    assert.equal(shareUrl("https://x.test/app/", "abc"), "https://x.test/app/#/passport?d=abc");
    assert.equal(
      shareUrl("https://x.test/app/#/passport", "abc"),
      "https://x.test/app/#/passport?d=abc",
    );
  });
});
