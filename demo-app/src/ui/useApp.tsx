// The React binding to the API. The screens use this hook and nothing else, so
// another front end can replace every file in this folder and call the same
// API paths (see src/api/endpoints.ts).

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import * as endpoints from "../api/endpoints.ts";
import { apiBase, messageOf } from "../api/client.ts";
import type { Bootstrap, ExtractReply, Level, Passport } from "../api/types.ts";

export interface AppApi {
  data: Bootstrap;
  apply: (shiftId: string) => Promise<void>;
  markWorked: (shiftId: string) => Promise<void>;
  extract: (shiftId: string, transcript: string) => Promise<ExtractReply>;
  submitProof: (input: {
    shiftId: string;
    skill: string;
    statement: string;
    level: Level;
  }) => Promise<void>;
  confirmProof: (
    id: string,
    by: string,
    level: Level,
    witnessNote?: string,
  ) => Promise<void>;
  declineProof: (id: string) => Promise<void>;
  setActingSupervisor: (name: string) => Promise<void>;
  reset: () => Promise<void>;
  share: () => Promise<string>;
  sharedPassport: (token: string) => Promise<Passport>;
}

const Ctx = createContext<AppApi | null>(null);

function LoadingScreen() {
  return (
    <div className="page container">
      <div className="card empty-state">
        <h3>Opening the demo</h3>
        <p className="muted">Reading the data from the API…</p>
      </div>
    </div>
  );
}

function ApiDownScreen({ error, onRetry }: { error: string; onRetry: () => void }) {
  return (
    <div className="page container">
      <div className="card empty-state">
        <h3>The API is not connected</h3>
        <p className="muted">{error}</p>
        <p className="tiny muted">
          Start the server with <code>npm start</code> in <code>server/</code>. If the API
          is on another address, set <code>VITE_API_BASE</code> to it.
        </p>
        <p className="tiny mono muted">{apiBase}</p>
        <button className="btn btn-primary" onClick={onRetry}>
          Try again
        </button>
      </div>
    </div>
  );
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Bootstrap | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  // A quiet read keeps the screens in place; a normal one shows the waiting
  // screen, and is used on the first load only.
  const load = useCallback(async (quiet = false) => {
    if (!quiet) setLoading(true);
    try {
      setData(await endpoints.getBootstrap());
      setError("");
    } catch (e) {
      setError(messageOf(e));
    } finally {
      if (!quiet) setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  // Each action changes the state on the server, then reads the new state back.
  const apply = useCallback(
    async (shiftId: string) => {
      await endpoints.applyToShift(shiftId);
      await load(true);
    },
    [load],
  );

  const markWorked = useCallback(
    async (shiftId: string) => {
      await endpoints.markShiftWorked(shiftId);
      await load(true);
    },
    [load],
  );

  const extract = useCallback(
    (shiftId: string, transcript: string) =>
      endpoints.extractFromTranscript(shiftId, transcript),
    [],
  );

  const submitProof = useCallback(
    async (input: { shiftId: string; skill: string; statement: string; level: Level }) => {
      await endpoints.sendProof(input);
      await load(true);
    },
    [load],
  );

  const confirmProof = useCallback(
    async (id: string, by: string, level: Level, witnessNote?: string) => {
      await endpoints.confirmProof(id, { by, level, witnessNote });
      await load(true);
    },
    [load],
  );

  const declineProof = useCallback(
    async (id: string) => {
      await endpoints.declineProof(id);
      await load(true);
    },
    [load],
  );

  const setActingSupervisor = useCallback(
    async (name: string) => {
      await endpoints.setActingSupervisor(name);
      await load(true);
    },
    [load],
  );

  const reset = useCallback(async () => {
    await endpoints.resetDemo();
    await load(true);
  }, [load]);

  const share = useCallback(async () => {
    const { token } = await endpoints.createShare();
    return token;
  }, []);

  const sharedPassport = useCallback(
    (token: string) => endpoints.getSharedPassport(token),
    [],
  );

  const value = useMemo<AppApi | null>(
    () =>
      data
        ? {
            data,
            apply,
            markWorked,
            extract,
            submitProof,
            confirmProof,
            declineProof,
            setActingSupervisor,
            reset,
            share,
            sharedPassport,
          }
        : null,
    [
      data,
      apply,
      markWorked,
      extract,
      submitProof,
      confirmProof,
      declineProof,
      setActingSupervisor,
      reset,
      share,
      sharedPassport,
    ],
  );

  if (!value) {
    return loading ? <LoadingScreen /> : <ApiDownScreen error={error} onRetry={() => void load()} />;
  }

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp(): AppApi {
  const value = useContext(Ctx);
  if (!value) throw new Error("useApp must be used inside AppProvider");
  return value;
}
