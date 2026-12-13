import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { parseRecord, statementOf, type Runner } from "../src/statement.ts";

const RECORD = {
  said: "i set up twelve table before the gate open",
  text: "I set up twelve table before the gate open.",
  words: 8,
  fixes: [],
  changed: false,
  verified: true,
};

describe("parseRecord", () => {
  it("reads a full record", () => {
    const record = parseRecord(JSON.stringify(RECORD));
    assert.ok(record);
    assert.equal(record.text, "I set up twelve table before the gate open.");
    assert.equal(record.words, 8);
    assert.equal(record.verified, true);
    assert.deepEqual(record.fixes, []);
  });

  it("keeps a reason when the model could not keep the words", () => {
    const record = parseRecord(
      JSON.stringify({ ...RECORD, verified: false, reason: "the record has 6 words" }),
    );
    assert.equal(record?.verified, false);
    assert.match(record?.reason ?? "", /6 words/);
  });

  it("refuses output that is not the record", () => {
    assert.equal(parseRecord("not json"), null);
    assert.equal(parseRecord(""), null);
    assert.equal(parseRecord(JSON.stringify({ said: "hi" })), null);
    assert.equal(parseRecord(JSON.stringify({ ...RECORD, text: "   " })), null);
    assert.equal(parseRecord(JSON.stringify({ ...RECORD, words: "eight" })), null);
  });

  it("drops a broken fix but keeps the record", () => {
    const record = parseRecord(
      JSON.stringify({ ...RECORD, fixes: [{ said: "table" }, { said: "gate", write: "gates" }] }),
    );
    assert.equal(record?.fixes.length, 1);
    assert.equal(record?.fixes[0].write, "gates");
  });
});

describe("statementOf", () => {
  it("runs the model and gives the record", async () => {
    const calls: { command: string; args: string[] }[] = [];
    const run: Runner = async (command, args) => {
      calls.push({ command, args });
      return JSON.stringify(RECORD);
    };
    const record = await statementOf("i set up twelve table before the gate open", {
      python: "python3",
      run,
    });
    assert.equal(record?.text, RECORD.text);
    assert.equal(calls.length, 1);
    assert.deepEqual(calls[0].args, [
      "-m",
      "cactus",
      "statement",
      "i set up twelve table before the gate open",
    ]);
  });

  it("gives null when the model is not there", async () => {
    const run: Runner = async () => {
      throw new Error("spawn python ENOENT");
    };
    assert.equal(await statementOf("i fixed the shade", { run }), null);
  });

  it("gives null when the model answers something else", async () => {
    const run: Runner = async () => "Kia ora, how can I help?";
    assert.equal(await statementOf("i fixed the shade", { run }), null);
  });

  it("gives null for empty words and adds no call", async () => {
    let called = false;
    const run: Runner = async () => {
      called = true;
      return JSON.stringify(RECORD);
    };
    assert.equal(await statementOf("   ", { run }), null);
    assert.equal(called, false);
  });

  it("stays off when CACTUS_DISABLED is 1", async () => {
    process.env.CACTUS_DISABLED = "1";
    try {
      assert.equal(await statementOf("i fixed the shade", { run: async () => JSON.stringify(RECORD) }), null);
    } finally {
      delete process.env.CACTUS_DISABLED;
    }
  });
});
