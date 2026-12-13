// The server keeps demo state per browser session, so one visitor's clicks do
// not pollute another visitor's view. Shares (passport links) stay global so a
// link made on one device opens on another. A broken or missing file falls
// back to the seed data.

import { AsyncLocalStorage } from "node:async_hooks";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { seedState } from "./domain/data.ts";
import { reducer, type Action } from "./domain/reducer.ts";
import type { Passport } from "./domain/passport.ts";
import type { State } from "./domain/types.ts";

export interface Share {
  token: string;
  createdAt: string;
  passport: Passport;
}

interface SessionData {
  state: State;
}

interface FileData {
  version: number;
  // Only the default ("shared") session is persisted, so restart keeps one
  // clean demo state. Per-visitor sessions are in memory only.
  state: State;
  shares: Record<string, Share>;
}

export interface StoreOptions {
  file?: string | null;
  initial?: State;
}

const SESSION_STORE = new AsyncLocalStorage<string>();
const DEFAULT_SESSION = "shared";

export function currentSession(): string {
  return SESSION_STORE.getStore() ?? DEFAULT_SESSION;
}

export function withSession<T>(id: string, fn: () => T): T {
  return SESSION_STORE.run(id, fn);
}

function clone(state: State): State {
  return structuredClone(state);
}

export function createStore(options: StoreOptions = {}) {
  const file = options.file ?? null;
  const shares: Record<string, Share> = {};

  // Load persisted state (default session only).
  let persistedState: State | null = null;
  if (file) {
    try {
      const raw = JSON.parse(readFileSync(file, "utf8")) as Partial<FileData> | null;
      if (raw && raw.version === 2 && raw.state && Array.isArray(raw.state.proofs)) {
        persistedState = raw.state;
        if (raw.shares && typeof raw.shares === "object") {
          Object.assign(shares, raw.shares);
        }
      }
    } catch {
      // No file yet, or a file that no longer matches. Start from the seed.
    }
  }

  const sessions = new Map<string, SessionData>();
  sessions.set(DEFAULT_SESSION, {
    state: clone(persistedState ?? options.initial ?? seedState),
  });

  function sessionData(): SessionData {
    const id = currentSession();
    let s = sessions.get(id);
    if (!s) {
      s = { state: clone(options.initial ?? seedState) };
      sessions.set(id, s);
    }
    return s;
  }

  function save() {
    if (!file) return;
    // Persist only the default session, so visitors do not overwrite the file.
    if (currentSession() !== DEFAULT_SESSION) return;
    try {
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(
        file,
        JSON.stringify({ version: 2, state: sessions.get(DEFAULT_SESSION)!.state, shares }, null, 2),
        "utf8",
      );
    } catch {
      // A read-only disk must not stop the API. The state stays in memory.
    }
  }

  return {
    getState(): State {
      return sessionData().state;
    },
    getShare(token: string): Share | undefined {
      return shares[token];
    },
    apply(action: Action): State {
      const s = sessionData();
      s.state = reducer(s.state, action);
      save();
      return s.state;
    },
    addShare(share: Share): void {
      shares[share.token] = share;
      save();
    },
    reset(): State {
      const s = sessionData();
      s.state = clone(seedState);
      save();
      return s.state;
    },
  };
}

export type Store = ReturnType<typeof createStore>;