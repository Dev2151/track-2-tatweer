import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { shifts } from "../src/core/data.ts";
import { extractProof } from "../src/core/extract.ts";

// Fixed transcripts. Each one must give the expected skill and level.
// The extract rule works on the sample vocabulary only (PROGRESS.md, section 3).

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
