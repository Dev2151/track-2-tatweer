// Derived views of the state. Pure functions, so a new front end can reuse them.

import type { Proof, Shift, State, Supervisor } from "./types.ts";
import { shifts } from "./data.ts";

export function shiftById(id: string): Shift | undefined {
  return shifts.find((s) => s.id === id);
}

export function verifiedForWorker(state: State): Proof[] {
  return state.proofs.filter(
    (p) => p.status === "confirmed" && p.workerName === state.worker.name,
  );
}

export function pendingForWorker(state: State): Proof[] {
  return state.proofs.filter(
    (p) => p.status === "pending" && p.workerName === state.worker.name,
  );
}

// The inbox of the supervisor who is acting on this device. A request goes to
// the supervisor who ran that shift, not to every supervisor.
export function inboxFor(state: State): Proof[] {
  return state.proofs.filter((p) => {
    if (p.status !== "pending") return false;
    return shiftById(p.shiftId)?.supervisor.name === state.actingSupervisor;
  });
}

export function completedShiftsFor(state: State): Shift[] {
  return state.applications
    .filter((a) => a.status === "completed")
    .map((a) => shiftById(a.shiftId))
    .filter((s): s is Shift => Boolean(s));
}

// Shifts a worker can write a proof for: applied (will be marked worked on
// submit) or already completed. This closes the worked gap in the Path page.
export function workableShiftsFor(state: State): Shift[] {
  return state.applications
    .filter((a) => a.status === "applied" || a.status === "completed")
    .map((a) => shiftById(a.shiftId))
    .filter((s): s is Shift => Boolean(s));
}

export function appliedIdsFor(state: State): string[] {
  return state.applications.map((a) => a.shiftId);
}

export function supervisors(): Supervisor[] {
  const seen = new Map<string, Supervisor>();
  for (const s of shifts) {
    if (!seen.has(s.supervisor.name)) seen.set(s.supervisor.name, s.supervisor);
  }
  return [...seen.values()];
}

// A stable number for one worker, so every passport is not the same one.
// Not a security feature: it only makes the demo card look individual.
export function passportNumber(name: string, area: string): string {
  const src = `${name}|${area}`;
  let h = 7;
  for (let i = 0; i < src.length; i += 1) h = (h * 31 + src.charCodeAt(i)) % 0xffffff;
  const body = h.toString(36).toUpperCase().padStart(4, "0").slice(-4);
  const areaCode = area.replace(/[^A-Za-z]/g, "").slice(0, 2).toUpperCase().padEnd(2, "X");
  return `SHA-${body}-${areaCode}`;
}
