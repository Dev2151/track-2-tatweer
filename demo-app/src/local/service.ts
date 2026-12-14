// Every rule of the app lives here: the views the API returns, the checks on
// the input, and the state changes. No HTTP details in this file.

import { randomId } from "./ids.ts";
import { shifts } from "./domain/data.ts";
import { today } from "./domain/date.ts";
import { extractProof, type ExtractedProof } from "./domain/extract.ts";
import { buildPassport, type Passport } from "./domain/passport.ts";
import {
  appliedIdsFor,
  completedShiftsFor,
  workableShiftsFor,
  inboxFor,
  passportNumber,
  pendingForWorker,
  shiftById,
  supervisors,
  verifiedForWorker,
} from "./domain/selectors.ts";
import type { Level, Proof, Shift, State, Supervisor, Worker } from "./domain/types.ts";
import { HttpError } from "./errors.ts";
import { statementOf, type StatementRecord } from "./statement.ts";
import type { Store } from "./store.ts";


// The share link carries the passport in the token, so it opens on any phone
// without a server. base64url keeps it safe in the address.
function encodeToken(value: unknown): string {
  const bytes = new TextEncoder().encode(JSON.stringify(value));
  let bin = "";
  bytes.forEach((b) => {
    bin += String.fromCharCode(b);
  });
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function decodeToken(token: string): unknown | null {
  try {
    const b64 = token.replace(/-/g, "+").replace(/_/g, "/");
    const pad = "=".repeat((4 - (b64.length % 4)) % 4);
    const bin = atob(b64 + pad);
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return null;
  }
}

export const MIN_WORDS = 10;
export const LEVELS: Level[] = ["Assisted", "Worked alone", "Led others"];

// Everything the worker screens need, in one reply.
export interface Bootstrap {
  worker: Worker;
  shifts: Shift[];
  supervisors: Supervisor[];
  actingSupervisor: string;
  applications: State["applications"];
  appliedIds: string[];
  completedShifts: Shift[];
  workableShifts: Shift[];
  // The worker's own proofs, newest first.
  myProofs: Proof[];
  verified: Proof[];
  pending: Proof[];
  // Pending requests for the acting supervisor.
  inbox: Proof[];
  // Confirmed proofs, all workers, newest first. The verify screen lists them.
  history: Proof[];
  counts: { inbox: number; confirmed: number; declined: number };
  passport: Passport;
  passportNumber: string;
}

export function bootstrap(state: State): Bootstrap {
  const inbox = inboxFor(state);
  return {
    worker: state.worker,
    shifts,
    supervisors: supervisors(),
    actingSupervisor: state.actingSupervisor,
    applications: state.applications,
    appliedIds: appliedIdsFor(state),
    completedShifts: completedShiftsFor(state),
    workableShifts: workableShiftsFor(state),
    myProofs: state.proofs.filter((p) => p.workerName === state.worker.name),
    verified: verifiedForWorker(state),
    pending: pendingForWorker(state),
    inbox,
    history: state.proofs.filter((p) => p.status === "confirmed"),
    counts: {
      inbox: inbox.length,
      confirmed: state.proofs.filter((p) => p.status === "confirmed").length,
      declined: state.proofs.filter((p) => p.status === "declined").length,
    },
    passport: buildPassport(state, state.worker.name),
    passportNumber: passportNumber(state.worker.name, state.worker.area),
  };
}

export function listShifts(): Shift[] {
  return shifts;
}

export function listSupervisors(): Supervisor[] {
  return supervisors();
}

export function listInbox(state: State): Proof[] {
  return inboxFor(state);
}

export function passportOf(state: State): Passport {
  return buildPassport(state, state.worker.name);
}

export function shiftOr404(shiftId: unknown): Shift {
  if (typeof shiftId !== "string") throw new HttpError(400, "shiftId is missing");
  const shift = shiftById(shiftId);
  if (!shift) throw new HttpError(404, `There is no shift with id ${shiftId}`);
  return shift;
}

export function levelOr400(level: unknown): Level {
  if (typeof level !== "string" || !LEVELS.includes(level as Level)) {
    throw new HttpError(400, `level must be one of: ${LEVELS.join(", ")}`);
  }
  return level as Level;
}

export function supervisorOr400(name: unknown): Supervisor {
  if (typeof name !== "string" || !name.trim()) {
    throw new HttpError(400, "The name of the supervisor is missing");
  }
  const found = supervisors().find((s) => s.name === name.trim());
  if (!found) throw new HttpError(400, `There is no supervisor named ${name}`);
  return found;
}

function wordCount(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}

export function statementOr400(statement: unknown): string {
  const text = typeof statement === "string" ? statement.trim() : "";
  if (!text) throw new HttpError(400, "The statement is empty");
  if (wordCount(text) < MIN_WORDS) {
    throw new HttpError(
      400,
      `Add one more detail. About 20 words works best (${MIN_WORDS} at least).`,
    );
  }
  return text;
}

export function applyToShift(store: Store, shiftId: unknown): State["applications"][number] {
  const shift = shiftOr404(shiftId);
  const before = store.getState().applications.length;
  const state = store.apply({ type: "apply", shiftId: shift.id, at: today() });
  if (state.applications.length === before) {
    throw new HttpError(409, "You already applied to this shift");
  }
  return state.applications[state.applications.length - 1];
}

export function markShiftWorked(store: Store, shiftId: unknown): State["applications"][number] {
  const shift = shiftOr404(shiftId);
  const state = store.getState();
  const app = state.applications.find((a) => a.shiftId === shift.id);
  if (!app) throw new HttpError(409, "You have not applied to this shift");
  if (app.status === "completed") throw new HttpError(409, "This shift is already marked as worked");
  const before = app.status;
  const next = store.apply({ type: "markWorked", shiftId: shift.id, at: today() });
  const updated = next.applications.find((a) => a.shiftId === shift.id)!;
  if (updated.status === before) throw new HttpError(409, "Could not mark this shift as worked");
  return updated;
}

export function setActingSupervisor(store: Store, name: unknown): string {
  const supervisor = supervisorOr400(name);
  store.apply({ type: "setActingSupervisor", name: supervisor.name });
  return supervisor.name;
}

export interface ExtractReply extends ExtractedProof {
  // The JSON record from the statement model, or null when it is not there.
  record: StatementRecord | null;
}

export async function extract(
  store: Store,
  shiftId: unknown,
  transcript: unknown,
): Promise<ExtractReply> {
  const shift = shiftOr404(shiftId);
  if (typeof transcript !== "string") throw new HttpError(400, "transcript is missing");
  // The model keeps the words one to one and adds the capital letters and the
  // full stop. When it is not there, the words stay as they were said.
  const record = await statementOf(transcript);
  const text = record?.verified ? record.text : transcript.trim();
  return { ...extractProof(text, shift), record };
}

export function submitProof(
  store: Store,
  input: { shiftId?: unknown; skill?: unknown; statement?: unknown; level?: unknown },
): { proof: Proof; extracted: ExtractedProof } {
  const shift = shiftOr404(input.shiftId);
  const statement = statementOr400(input.statement);
  if (typeof input.skill !== "string" || !shift.skills.includes(input.skill)) {
    throw new HttpError(400, `skill must be one of: ${shift.skills.join(", ")}`);
  }
  const level = levelOr400(input.level);
  const state = store.getState();
  // Close the worked gap: a worker who applies and then submits proof has
  // worked the shift. Mark it completed so the proof loop does not stall.
  const app = state.applications.find((a) => a.shiftId === shift.id);
  if (app && app.status === "applied") {
    store.apply({ type: "markWorked", shiftId: shift.id, at: today() });
  }
  const proof: Proof = {
    id: `p-${Date.now()}-${randomId(3)}`,
    workerName: state.worker.name,
    workerArea: state.worker.area,
    shiftId: shift.id,
    skill: input.skill,
    statement,
    level,
    status: "pending",
    // The request goes to the supervisor who ran that shift.
    supervisor: shift.supervisor,
    createdAt: today(),
  };
  store.apply({ type: "submitProof", proof });
  return { proof, extracted: extractProof(statement, shift) };
}

function pendingProofOr404(store: Store, id: string): Proof {
  const proof = store.getState().proofs.find((p) => p.id === id);
  if (!proof) throw new HttpError(404, `There is no proof with id ${id}`);
  if (proof.status !== "pending") {
    throw new HttpError(409, `This request is already ${proof.status}`);
  }
  return proof;
}

export function confirmProof(
  store: Store,
  id: string,
  input: { by?: unknown; level?: unknown; witnessNote?: unknown },
): Proof {
  const proof = pendingProofOr404(store, id);
  // No one signs off their own work, not even in the demo. Check this first,
  // because the worker is not in the supervisor list.
  const byName = typeof input.by === "string" ? input.by.trim() : "";
  if (byName && byName === proof.workerName) {
    throw new HttpError(400, "You cannot confirm your own work");
  }
  const by = supervisorOr400(byName);
  const level = input.level === undefined || input.level === null
    ? undefined
    : levelOr400(input.level);
  const witnessNote =
    typeof input.witnessNote === "string" && input.witnessNote.trim()
      ? input.witnessNote.trim()
      : undefined;
  const state = store.apply({
    type: "confirmProof",
    id,
    level,
    witnessNote,
    by,
    at: today(),
  });
  return state.proofs.find((p) => p.id === id) as Proof;
}

export function declineProof(store: Store, id: string): Proof {
  pendingProofOr404(store, id);
  const state = store.apply({ type: "declineProof", id });
  return state.proofs.find((p) => p.id === id) as Proof;
}

export function createShare(store: Store): string {
  const state = store.getState();
  const passport = buildPassport(state, state.worker.name, true);
  const shared: Passport = { ...passport, sharedAt: today() };
  const token = encodeToken({ at: new Date().toISOString(), passport: shared });
  store.addShare({ token, createdAt: new Date().toISOString(), passport: shared });
  return token;
}

export function sharedPassport(store: Store, token: string): Passport {
  const packed = decodeToken(token);
  if (packed && typeof packed === "object" && (packed as { passport?: unknown }).passport) {
    return (packed as { passport: Passport }).passport;
  }
  const share = store.getShare(token);
  if (!share) throw new HttpError(404, "This passport link is not valid");
  return share.passport;
}

export function reset(store: Store): Bootstrap {
  return bootstrap(store.reset());
}
