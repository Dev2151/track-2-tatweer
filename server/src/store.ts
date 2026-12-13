// The server keeps one demo state and saves it to a JSON file, so a restart
// does not lose changes. A broken, missing, or old-version file falls back
// to the empty seed data, so a first visit starts with nothing filled in.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { seedState } from "./domain/data.ts";
import { reducer, type Action } from "./domain/reducer.ts";
import type { Passport } from "./domain/passport.ts";
import type { State } from "./domain/types.ts";

export interface Share {
  token: string;
  createdAt: string;
  // A snapshot taken when the link was made. The reader only reads it.
  passport: Passport;
}

interface Data {
  version: number;
  state: State;
  shares: Record<string, Share>;
}

export interface StoreOptions {
  // Path of the JSON file. Use null to keep everything in memory (tests).
  file?: string | null;
  initial?: State;
}

function clone(state: State): State {
  return structuredClone(state);
}

function read(file: string): Data | null {
  try {
    const raw = JSON.parse(readFileSync(file, "utf8")) as Partial<Data> | null;
    if (!raw || typeof raw !== "object") return null;
    // First-visit build: old saved data (with sample proofs filled in) is discarded.
    if (raw.version !== 2) return null;
    if (!raw.state || !Array.isArray(raw.state.proofs)) return null;
    return {
      version: 2,
      state: raw.state,
      shares: raw.shares && typeof raw.shares === "object" ? raw.shares : {},
    };
  } catch {
    // No file yet, or a file that no longer matches. Start from the seed.
    return null;
  }
}

export function createStore(options: StoreOptions = {}) {
  const file = options.file ?? null;
  let data: Data = read(file ?? "") ?? {
    version: 2,
    state: clone(options.initial ?? seedState),
    shares: {},
  };

  function save() {
    if (!file) return;
    try {
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, JSON.stringify(data, null, 2), "utf8");
    } catch {
      // A read-only disk must not stop the API. The state stays in memory.
    }
  }

  return {
    getState(): State {
      return data.state;
    },
    getShare(token: string): Share | undefined {
      return data.shares[token];
    },
    apply(action: Action): State {
      data.state = reducer(data.state, action);
      save();
      return data.state;
    },
    addShare(share: Share): void {
      data.shares[share.token] = share;
      save();
    },
    reset(): State {
      data.state = clone(seedState);
      data.shares = {};
      save();
      return data.state;
    },
  };
}

export type Store = ReturnType<typeof createStore>;
