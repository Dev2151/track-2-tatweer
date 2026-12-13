import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  type ReactNode,
} from "react";
import { seedState, shifts } from "./data";
import { today } from "./date";
import type { Level, Proof, Shift, State } from "./types";

const KEY = "shawarma.state.v1";

// Two proofs sent in the same millisecond must not share an id. A shared id
// would give React a duplicate key and confirm or decline the wrong proof.
let proofSeq = 0;
function nextProofId() {
  proofSeq += 1;
  return `p-${Date.now()}-${proofSeq}`;
}

function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as State;
      if (
        parsed.worker &&
        typeof parsed.worker.name === "string" &&
        parsed.worker.name.trim() !== "" &&
        Array.isArray(parsed.applications) &&
        Array.isArray(parsed.proofs)
      ) {
        return parsed;
      }
    }
  } catch {
    // ignore a broken demo state
  }
  return seedState;
}

type Action =
  | { type: "apply"; shiftId: string }
  | { type: "withdraw"; shiftId: string }
  | { type: "submitProof"; proof: Proof }
  | {
      type: "confirmProof";
      id: string;
      level?: Level;
      witnessNote?: string;
    }
  | { type: "declineProof"; id: string }
  | { type: "reset" };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "apply":
      if (state.applications.some((a) => a.shiftId === action.shiftId)) return state;
      return {
        ...state,
        applications: [
          ...state.applications,
          { shiftId: action.shiftId, status: "applied", appliedAt: today() },
        ],
      };
    case "withdraw":
      return {
        ...state,
        applications: state.applications.filter(
          (a) => a.shiftId !== action.shiftId || a.status === "completed",
        ),
      };
    case "submitProof":
      return { ...state, proofs: [action.proof, ...state.proofs] };
    case "confirmProof":
      return {
        ...state,
        proofs: state.proofs.map((p) =>
          p.id === action.id
            ? {
                ...p,
                status: "confirmed" as const,
                level: action.level ?? p.level,
                witnessNote: action.witnessNote || p.witnessNote,
                confirmedAt: today(),
              }
            : p,
        ),
      };
    case "declineProof":
      return {
        ...state,
        proofs: state.proofs.map((p) =>
          p.id === action.id ? { ...p, status: "declined" as const } : p,
        ),
      };
    case "reset":
      return seedState;
    default:
      return state;
  }
}

interface Store {
  state: State;
  shifts: Shift[];
  verified: Proof[];
  pending: Proof[];
  appliedIds: string[];
  shiftById: (id: string) => Shift | undefined;
  apply: (shiftId: string) => void;
  submitProof: (input: {
    shiftId: string;
    skill: string;
    statement: string;
    level: Level;
  }) => void;
  confirmProof: (id: string, level?: Level, witnessNote?: string) => void;
  declineProof: (id: string) => void;
  reset: () => void;
}

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, load);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      // Private mode or a full disk must not crash the demo.
    }
  }, [state]);

  const value = useMemo<Store>(() => {
    const shiftById = (id: string) => shifts.find((s) => s.id === id);
    return {
      state,
      shifts,
      shiftById,
      verified: state.proofs.filter(
        (p) => p.status === "confirmed" && p.workerName === state.worker.name,
      ),
      pending: state.proofs.filter((p) => p.status === "pending"),
      appliedIds: state.applications.map((a) => a.shiftId),
      apply: (shiftId) => dispatch({ type: "apply", shiftId }),
      submitProof: ({ shiftId, skill, statement, level }) => {
        const shift = shiftById(shiftId);
        if (!shift) return;
        dispatch({
          type: "submitProof",
          proof: {
            id: nextProofId(),
            workerName: state.worker.name,
            workerArea: state.worker.area,
            shiftId,
            skill,
            statement,
            level,
            status: "pending",
            supervisor: shift.supervisor,
            createdAt: today(),
          },
        });
      },
      confirmProof: (id, level, witnessNote) =>
        dispatch({ type: "confirmProof", id, level, witnessNote }),
      declineProof: (id) => dispatch({ type: "declineProof", id }),
      reset: () => dispatch({ type: "reset" }),
    };
  }, [state]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const store = useContext(StoreContext);
  if (!store) throw new Error("useStore must be used inside StoreProvider");
  return store;
}

export function formatDate(iso: string) {
  return new Date(`${iso}T12:00:00`).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

export function formatLongDate(iso: string) {
  return new Date(`${iso}T12:00:00`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
