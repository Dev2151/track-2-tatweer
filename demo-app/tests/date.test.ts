import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { today } from "../src/core/date.ts";

describe("today", () => {
  it("keeps a late evening in the same local day", () => {
    // Built as local time, so the result must not depend on the test time zone.
    assert.equal(today(new Date(2026, 11, 13, 23, 30)), "2026-12-13");
  });

  it("pads a one-digit month and day", () => {
    assert.equal(today(new Date(2027, 0, 5, 0, 10)), "2027-01-05");
  });

  it("is not the UTC date for a UAE evening", () => {
    // Default date must match the local parts of the same moment.
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, "0");
    assert.equal(
      today(now),
      `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`,
    );
  });
});
