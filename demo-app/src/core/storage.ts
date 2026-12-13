// Save and load the demo state. Both calls can fail (private mode, full disk),
// so both are guarded and the app keeps working in memory.

import type { State } from "./types.ts";

export const STORAGE_KEY = "shawarma.state.v1";

export function loadState(seed: State, key: string = STORAGE_KEY): State {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return seed;
    const parsed = JSON.parse(raw) as Partial<State> | null;
    if (!parsed || typeof parsed !== "object") return seed;
    if (!parsed.worker) return seed;
    if (!Array.isArray(parsed.applications) || !Array.isArray(parsed.proofs)) return seed;
    return {
      worker: parsed.worker,
      applications: parsed.applications,
      proofs: parsed.proofs,
      actingSupervisor:
        typeof parsed.actingSupervisor === "string"
          ? parsed.actingSupervisor
          : seed.actingSupervisor,
    };
  } catch {
    // A broken or blocked storage must not stop the demo.
    return seed;
  }
}

export function saveState(state: State, key: string = STORAGE_KEY): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
