// The app brain, with no React in it. A front end holds one store, subscribes,
// and calls these actions. Replace the front end and this file stays.

import type { Level, Proof, State, Supervisor } from "./types.ts";
import { seedState, shifts } from "./data.ts";
import { today } from "./date.ts";
import { reducer, type Action } from "./reducer.ts";
import { loadState, saveState } from "./storage.ts";

export interface NewProofInput {
  shiftId: string;
  skill: string;
  statement: string;
  level: Level;
}

export interface AppStore {
  getState(): State;
  subscribe(listener: () => void): () => void;
  apply(shiftId: string): void;
  submitProof(input: NewProofInput): Proof | null;
  confirmProof(id: string, level: Level | undefined, witnessNote: string | undefined, by: Supervisor): void;
  declineProof(id: string): void;
  setActingSupervisor(name: string): void;
  reset(): void;
}

export interface CreateAppOptions {
  initial?: State;
  save?: (state: State) => void;
}

export function createApp(options: CreateAppOptions = {}): AppStore {
  const save = options.save ?? saveState;
  let state: State = options.initial ?? loadState(seedState);
  const listeners = new Set<() => void>();

  function set(next: State) {
    state = next;
    save(state);
    for (const listener of listeners) listener();
  }

  function dispatch(action: Action) {
    set(reducer(state, action));
  }

  return {
    getState: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    apply(shiftId) {
      dispatch({ type: "apply", shiftId, at: today() });
    },
    submitProof({ shiftId, skill, statement, level }) {
      const shift = shifts.find((s) => s.id === shiftId);
      if (!shift) return null;
      const proof: Proof = {
        id: `p-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        workerName: state.worker.name,
        workerArea: state.worker.area,
        shiftId,
        skill,
        statement,
        level,
        status: "pending",
        supervisor: shift.supervisor,
        createdAt: today(),
      };
      dispatch({ type: "submitProof", proof });
      return proof;
    },
    confirmProof(id, level, witnessNote, by) {
      dispatch({ type: "confirmProof", id, level, witnessNote, by, at: today() });
    },
    declineProof(id) {
      dispatch({ type: "declineProof", id });
    },
    setActingSupervisor(name) {
      dispatch({ type: "setActingSupervisor", name });
    },
    reset() {
      dispatch({ type: "reset", state: seedState });
    },
  };
}
