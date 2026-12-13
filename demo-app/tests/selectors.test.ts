import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { seedState } from "../src/core/data.ts";
import {
  inboxFor,
  passportNumber,
  supervisors,
  verifiedForWorker,
} from "../src/core/selectors.ts";
import { reducer } from "../src/core/reducer.ts";

describe("selectors", () => {
  it("gives each supervisor their own shifts", () => {
    assert.equal(supervisors().length, 6);
  });

  it("shows only the acting supervisor's requests", () => {
    // The seed has two pending requests: Fatima's shift and Hind's shift.
    assert.equal(inboxFor(seedState).length, 0);
    assert.equal(inboxFor({ ...seedState, actingSupervisor: "Fatima Al Ketbi" }).length, 1);
    assert.equal(inboxFor({ ...seedState, actingSupervisor: "Hind Al Zaabi" }).length, 1);
  });

  it("counts only the worker's confirmed skills", () => {
    assert.equal(verifiedForWorker(seedState).length, 2);
  });

  it("gives two workers two passport numbers", () => {
    const a = passportNumber("Mariam Al Hosani", "Madinat Zayed");
    const b = passportNumber("Hamad Al Shamsi", "Liwa");
    assert.notEqual(a, b);
    assert.match(a, /^SHA-[A-Z0-9]{4}-[A-Z]{2}$/);
  });
});

describe("reducer", () => {
  it("saves the name of the person who confirms", () => {
    const by = { name: "Fatima Al Ketbi", role: "Stage manager", org: "Liwa Culture Committee" };
    const next = reducer(seedState, {
      type: "confirmProof",
      id: "p-seed-3",
      level: "Led others",
      witnessNote: "I saw it.",
      by,
      at: "2026-12-13",
    });
    const proof = next.proofs.find((p) => p.id === "p-seed-3");
    assert.equal(proof?.status, "confirmed");
    assert.equal(proof?.level, "Led others");
    assert.equal(proof?.confirmedBy?.name, "Fatima Al Ketbi");
    assert.equal(proof?.confirmedAt, "2026-12-13");
  });

  it("does not change the old state", () => {
    const before = JSON.stringify(seedState);
    reducer(seedState, { type: "apply", shiftId: "s3", at: "2026-12-13" });
    assert.equal(JSON.stringify(seedState), before);
  });
});
