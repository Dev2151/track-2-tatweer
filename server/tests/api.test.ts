// The API from the outside: start a server on a free port, call it with fetch.

import assert from "node:assert/strict";
import type { Server } from "node:http";
import { after, before, describe, it } from "node:test";
import { createApiServer } from "../src/http.ts";
import { createStore } from "../src/store.ts";

let server: Server;
let base = "";

before(async () => {
  // No file: the test keeps the state in memory.
  server = createApiServer(createStore({ file: null }));
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("No port");
  base = `http://127.0.0.1:${address.port}/api`;
});

after(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()));
});

async function call(method: string, path: string, body?: unknown) {
  const res = await fetch(`${base}${path}`, {
    method,
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await res.json();
  return { status: res.status, data };
}

describe("API", () => {
  it("answers a health check", async () => {
    const { status, data } = await call("GET", "/health");
    assert.equal(status, 200);
    assert.equal(data.ok, true);
  });

  it("gives the front end one bootstrap reply", async () => {
    const { status, data } = await call("GET", "/bootstrap");
    assert.equal(status, 200);
    assert.equal(data.worker.name, "Mariam Al Hosani");
    assert.equal(data.shifts.length, 6);
    assert.equal(data.supervisors.length, 6);
    // First visit: nothing is pre-filled.
    assert.equal(data.applications.length, 0);
    assert.equal(data.completedShifts.length, 0);
    assert.equal(data.verified.length, 0);
    assert.equal(data.passport.skills.length, 0);
    assert.match(data.passportNumber, /^SHA-/);
    // The acting supervisor is Ali Al Marri, so his inbox is empty at the start.
    assert.equal(data.counts.inbox, 0);
  });

  it("keeps the words when the statement model is not there", async () => {
    process.env.CACTUS_PYTHON = "no-such-python-for-this-test";
    try {
      const { status, data } = await call("POST", "/extract", {
        shiftId: "s1",
        transcript: "I set up twelve tables before the gates opened.",
      });
      assert.equal(status, 200);
      assert.equal(data.record, null);
      assert.equal(data.statement, "I set up twelve tables before the gates opened.");
      assert.equal(data.skill, "Event set-up");
    } finally {
      delete process.env.CACTUS_PYTHON;
    }
  });

  it("refuses a short statement", async () => {
    const { status, data } = await call("POST", "/proofs", {
      shiftId: "s2",
      skill: "Crowd flow",
      statement: "I helped a lot today",
      level: "Assisted",
    });
    assert.equal(status, 400);
    assert.match(data.error, /10 at least/);
  });

  it("refuses an unknown shift and an unknown path", async () => {
    const missing = await call("POST", "/proofs", {
      shiftId: "s99",
      skill: "Crowd flow",
      statement: "I guided families at the east gate and kept the queue moving all night.",
      level: "Worked alone",
    });
    assert.equal(missing.status, 404);
    const unknown = await call("GET", "/nothing");
    assert.equal(unknown.status, 404);
  });

  it("takes a proof, shows it to the right supervisor and confirms it", async () => {
    const statement =
      "I guided about 300 visitors through the family night and split a blocked queue into two lines.";
    const sent = await call("POST", "/proofs", {
      shiftId: "s2",
      skill: "Guest welcome",
      statement,
      level: "Worked alone",
    });
    assert.equal(sent.status, 200);
    const id = sent.data.proof.id;
    assert.equal(sent.data.proof.status, "pending");
    assert.equal(sent.data.proof.supervisor.name, "Fatima Al Ketbi");
    // The voice rule runs on the server.
    assert.equal(sent.data.extracted.skillMatched, true);

    // Ali does not run the Liwa shift, so the request is not in his inbox.
    assert.equal((await call("GET", "/inbox")).data.length, 0);

    const switched = await call("POST", "/acting-supervisor", { name: "Fatima Al Ketbi" });
    assert.equal(switched.status, 200);
    const inbox = await call("GET", "/inbox");
    assert.equal(inbox.data.length, 1);
    assert.ok(inbox.data.some((p: { id: string }) => p.id === id));

    const confirmed = await call("POST", `/proofs/${id}/confirm`, {
      by: "Fatima Al Ketbi",
      level: "Led others",
      witnessNote: "I saw her split the queue.",
    });
    assert.equal(confirmed.status, 200);
    assert.equal(confirmed.data.proof.status, "confirmed");
    assert.equal(confirmed.data.proof.confirmedBy.name, "Fatima Al Ketbi");
    assert.equal(confirmed.data.proof.level, "Led others");

    // It now counts on the passport.
    const passport = await call("GET", "/passport");
    assert.equal(passport.data.counts.confirmed, 1);
    assert.equal(
      passport.data.skills.some((s: { skill: string }) => s.skill === "Guest welcome"),
      true,
    );
  });

  it("does not let a worker confirm their own proof", async () => {
    const sent = await call("POST", "/proofs", {
      shiftId: "s2",
      skill: "Crowd flow",
      statement: "I kept the stroller lane open for an hour and told the crew lead.",
      level: "Worked alone",
    });
    const id = sent.data.proof.id;
    const own = await call("POST", `/proofs/${id}/confirm`, {
      by: "Mariam Al Hosani",
    });
    assert.equal(own.status, 400);
    assert.match(own.data.error, /cannot confirm your own work/);
    // Clear it, so the next tests see the same counts.
    await call("POST", `/proofs/${id}/decline`);
  });

  it("refuses to answer the same request twice", async () => {
    const sent = await call("POST", "/proofs", {
      shiftId: "s1",
      skill: "Event set-up",
      statement: "I set up twelve tables and checked every shade cloth before the gates.",
      level: "Worked alone",
    });
    const id = sent.data.proof.id;
    const first = await call("POST", `/proofs/${id}/decline`);
    assert.equal(first.status, 200);
    assert.equal(first.data.proof.status, "declined");
    const second = await call("POST", `/proofs/${id}/decline`);
    assert.equal(second.status, 409);
  });

  it("makes a read-only share link", async () => {
    const made = await call("POST", "/shares");
    assert.equal(made.status, 200);
    assert.match(made.data.token, /^[A-Za-z0-9_-]{8,}$/);

    const shared = await call("GET", `/shares/${made.data.token}`);
    assert.equal(shared.status, 200);
    assert.equal(shared.data.readOnly, true);
    assert.equal(shared.data.name, "Mariam Al Hosani");
    assert.equal(shared.data.skills.length, 1);
    assert.equal(shared.data.counts.pending, 0);

    const broken = await call("GET", "/shares/not-a-token");
    assert.equal(broken.status, 404);
  });

  it("applies to a shift once", async () => {
    const first = await call("POST", "/applications", { shiftId: "s5" });
    assert.equal(first.status, 200);
    assert.equal(first.data.status, "applied");
    const again = await call("POST", "/applications", { shiftId: "s5" });
    assert.equal(again.status, 409);
  });

  it("resets the demo", async () => {
    const { data } = await call("POST", "/reset");
    assert.equal(data.verified.length, 0);
    assert.equal(data.applications.length, 0);
    assert.equal(data.counts.inbox, 0);
    assert.equal(data.actingSupervisor, "Ali Al Marri");
  });
});
