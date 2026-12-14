// The paths the screens call, answered in the browser. The app is one static
// site, so there is no server and no network request.

import { HttpError } from "./errors.ts";
import * as service from "./service.ts";
import { createStore } from "./store.ts";

const store = createStore();

export async function handle(
  method: "GET" | "POST",
  path: string,
  body: Record<string, unknown> = {},
): Promise<unknown> {
  const parts = path.split("/").filter(Boolean).map(decodeURIComponent);
  const [a, b, c] = parts;

  if (method === "GET") {
    if (a === "health") return { ok: true, time: new Date().toISOString() };
    if (a === "bootstrap") return service.bootstrap(store.getState());
    if (a === "shifts") return service.listShifts();
    if (a === "supervisors") return service.listSupervisors();
    if (a === "inbox") return service.listInbox(store.getState());
    if (a === "passport") return service.passportOf(store.getState());
    if (a === "shares" && b) return service.sharedPassport(store, b);
  }

  if (method === "POST") {
    if (a === "applications") return service.applyToShift(store, body.shiftId);
    if (a === "worked") return service.markShiftWorked(store, body.shiftId);
    if (a === "acting-supervisor") {
      return { actingSupervisor: service.setActingSupervisor(store, body.name) };
    }
    if (a === "extract") return service.extract(store, body.shiftId, body.transcript);
    if (a === "proofs" && !b) return service.submitProof(store, body);
    if (a === "proofs" && b && c === "confirm") {
      return { proof: service.confirmProof(store, b, body) };
    }
    if (a === "proofs" && b && c === "decline") {
      return { proof: service.declineProof(store, b) };
    }
    if (a === "shares") return { token: service.createShare(store) };
    if (a === "reset") return service.reset(store);
  }

  throw new HttpError(404, `Unknown endpoint: ${method} ${path}`);
}
