// The state machine. Pure: the same state and action always give the same
// result. No timer, no storage, no browser. A front end only sends actions.

import type { Level, Proof, State, Supervisor } from "./types.ts";

export type Action =
  | { type: "apply"; shiftId: string; at: string }
  | { type: "markWorked"; shiftId: string; at: string }
  | { type: "submitProof"; proof: Proof }
  | {
      type: "confirmProof";
      id: string;
      level?: Level;
      witnessNote?: string;
      by: Supervisor;
      at: string;
    }
  | { type: "declineProof"; id: string }
  | { type: "setActingSupervisor"; name: string }
  | { type: "reset"; state: State };

export function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "apply":
      if (state.applications.some((a) => a.shiftId === action.shiftId)) return state;
      return {
        ...state,
        applications: [
          ...state.applications,
          { shiftId: action.shiftId, status: "applied", appliedAt: action.at },
        ],
      };
    case "markWorked":
      if (!state.applications.some((a) => a.shiftId === action.shiftId && a.status === "applied"))
        return state;
      return {
        ...state,
        applications: state.applications.map((a) =>
          a.shiftId === action.shiftId && a.status === "applied"
            ? { ...a, status: "completed" as const, appliedAt: a.appliedAt }
            : a,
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
                confirmedAt: action.at,
                confirmedBy: action.by,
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
    case "setActingSupervisor":
      return { ...state, actingSupervisor: action.name };
    case "reset":
      return action.state;
    default:
      return state;
  }
}
