import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { shifts, seedState } from "../src/domain/data.ts";
import { today } from "../src/domain/date.ts";
import { extractProof } from "../src/domain/extract.ts";
import { buildPassport } from "../src/domain/passport.ts";
import { reducer } from "../src/domain/reducer.ts";
import {
  inboxFor,
  passportNumber,
  supervisors,
  verifiedForWorker,
} from "../src/domain/selectors.ts";

describe("date", () => {
  it("gives the local date, not the UTC date", () => {
    // 22:30 in the UAE is still the same day there, but the day before in UTC.
    const local = today(new Date(2026, 11, 13, 22, 30));
    assert.equal(local, "2026-12-13");
  });

  it("pads a single digit month and day", () => {
    assert.equal(today(new Date(2027, 0, 5, 9, 0)), "2027-01-05");
  });
});

function shift(id: string) {
  const found = shifts.find((s) => s.id === id);
  if (!found) throw new Error(`No sample shift with id ${id}`);
  return found;
}

describe("extractProof", () => {
  it("reads a set-up shift as Event set-up", () => {
    const result = extractProof(
      "I set up twelve tables and checked the shade before gates opened.",
      shift("s1"),
    );
    assert.equal(result.skill, "Event set-up");
    assert.equal(result.level, "Worked alone");
    assert.equal(result.skillMatched, true);
  });

  it("reads a queue decision as Crowd flow and Led others", () => {
    const result = extractProof(
      "I led two stewards and split the queue when the exit gate blocked.",
      shift("s2"),
    );
    assert.equal(result.skill, "Crowd flow");
    assert.equal(result.level, "Led others");
    assert.equal(result.levelMatched, true);
  });

  it("reads a cash count as Cash and card handling and Assisted", () => {
    const result = extractProof(
      "I helped the seller count the float and match the card receipts.",
      shift("s3"),
    );
    assert.equal(result.skill, "Cash and card handling");
    assert.equal(result.level, "Assisted");
  });

  it("reads a sound check as Sound check", () => {
    const result = extractProof(
      "I did the sound check on four microphones and replaced two batteries myself.",
      shift("s4"),
    );
    assert.equal(result.skill, "Sound check");
    assert.equal(result.level, "Worked alone");
  });

  it("reads a clean-up as Waste sorting and Assisted", () => {
    const result = extractProof(
      "I worked with a team to sort waste along the shore.",
      shift("s5"),
    );
    assert.equal(result.skill, "Waste sorting");
    assert.equal(result.level, "Assisted");
  });

  it("reads Arabic words for the same shift", () => {
    const result = extractProof(
      "قمت بإعداد الطاولات واللوحات قبل فتح البوابات",
      shift("s1"),
    );
    assert.equal(result.skill, "Event set-up");
    assert.equal(result.skillMatched, true);
  });

  it("reads an Arabic level word", () => {
    const result = extractProof("أشرفت على فريق من ثلاثة أشخاص في البوابة", shift("s2"));
    assert.equal(result.level, "Led others");
    assert.equal(result.levelMatched, true);
  });

  it("says when it cannot tell the skill or the level", () => {
    const result = extractProof("I did many things today and it was good", shift("s6"));
    assert.equal(result.skillMatched, false);
    assert.equal(result.levelMatched, false);
  });

  it("falls back to the first skill when there is no shift or text", () => {
    const result = extractProof("", undefined);
    assert.equal(result.skill, "");
    assert.equal(result.level, "Worked alone");
    assert.equal(result.statement, "");
    assert.equal(result.skillMatched, false);
  });
});

describe("selectors", () => {
  it("gives each supervisor their own shifts", () => {
    assert.equal(supervisors().length, 6);
  });

  it("starts empty on a first visit", () => {
    // No applications and no proofs are pre-filled. The worker starts blank.
    assert.equal(seedState.applications.length, 0);
    assert.equal(seedState.proofs.length, 0);
    assert.equal(inboxFor(seedState).length, 0);
    assert.equal(inboxFor({ ...seedState, actingSupervisor: "Fatima Al Ketbi" }).length, 0);
  });

  it("counts only the worker's confirmed skills", () => {
    assert.equal(verifiedForWorker(seedState).length, 0);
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
    const withProof = reducer(seedState, {
      type: "submitProof",
      proof: {
        id: "p-test-1",
        workerName: "Hamad Al Shamsi",
        workerArea: "Liwa",
        shiftId: "s2",
        skill: "Guest welcome",
        statement: "I welcomed families at the east gate and gave directions.",
        level: "Worked alone",
        status: "pending",
        supervisor: by,
        createdAt: "2026-12-09",
      },
    });
    const next = reducer(withProof, {
      type: "confirmProof",
      id: "p-test-1",
      level: "Led others",
      witnessNote: "I saw it.",
      by,
      at: "2026-12-13",
    });
    const proof = next.proofs.find((p) => p.id === "p-test-1");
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

describe("passport", () => {
  it("carries confirmed skills only", () => {
    const passport = buildPassport(seedState, "Mariam Al Hosani");
    assert.equal(passport.skills.length, 0);
    assert.equal(passport.counts.confirmed, 0);
    assert.equal(passport.counts.pending, 0);
    assert.equal(passport.counts.disputed, 0);
    assert.equal(passport.readOnly, false);
  });

  it("marks a shared passport read only", () => {
    const shared = buildPassport(seedState, "Mariam Al Hosani", true);
    assert.equal(shared.readOnly, true);
    assert.match(shared.number, /^SHA-/);
  });

  it("keeps another worker's passport empty", () => {
    const passport = buildPassport(seedState, "Hamad Al Shamsi");
    assert.equal(passport.skills.length, 0);
    assert.equal(passport.counts.pending, 0);
  });
});
