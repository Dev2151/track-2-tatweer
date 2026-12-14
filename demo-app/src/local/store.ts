// The demo state lives in this browser tab. A reload starts from the seed data,
// and the reset button does the same.

import { seedState } from "./domain/data.ts";
import { reducer, type Action } from "./domain/reducer.ts";
import type { Passport } from "./domain/passport.ts";
import type { State } from "./domain/types.ts";

export interface Share {
  token: string;
  createdAt: string;
  passport: Passport;
}

export interface Store {
  getState(): State;
  getShare(token: string): Share | undefined;
  apply(action: Action): State;
  addShare(share: Share): void;
  reset(): State;
}

function clone(state: State): State {
  return structuredClone(state);
}

export function createStore(): Store {
  let state = clone(seedState);
  const shares: Record<string, Share> = {};

  return {
    getState() {
      return state;
    },
    getShare(token: string) {
      return shares[token];
    },
    apply(action: Action) {
      state = reducer(state, action);
      return state;
    },
    addShare(share: Share) {
      shares[share.token] = share;
    },
    reset() {
      state = clone(seedState);
      return state;
    },
  };
}
