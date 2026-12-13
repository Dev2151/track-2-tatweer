// Build the passport view for one worker. It carries confirmed skills only,
// and the front end never edits it.

import type { Level, Proof, State, Supervisor } from "./types.ts";
import { passportNumber, shiftById } from "./selectors.ts";

export interface PassportSkill {
  skill: string;
  level: Level;
  statement: string;
  event: string;
  date: string;
  supervisor: Supervisor;
  witnessNote?: string;
}

export interface Passport {
  number: string;
  name: string;
  age: number;
  area: string;
  school: string;
  tagline: string;
  skills: PassportSkill[];
  counts: { confirmed: number; pending: number; disputed: number };
  // True for a link that someone else opened. That reader cannot change it.
  readOnly: boolean;
  sharedAt?: string;
}

export function toPassportSkill(p: Proof): PassportSkill {
  const shift = shiftById(p.shiftId);
  // The person who confirmed it, not the name on the shift.
  const by = p.confirmedBy ?? p.supervisor;
  return {
    skill: p.skill,
    level: p.level,
    statement: p.statement,
    event: shift?.event ?? "",
    date: p.confirmedAt || p.createdAt,
    supervisor: by,
    witnessNote: p.witnessNote,
  };
}

export function buildPassport(state: State, name: string, readOnly = false): Passport {
  const worker = state.worker;
  const proofs = state.proofs.filter((p) => p.workerName === name);
  const confirmed = proofs.filter((p) => p.status === "confirmed");
  return {
    number: passportNumber(name, worker.area),
    name,
    age: worker.age,
    area: worker.area,
    school: worker.school,
    tagline: worker.tagline,
    skills: confirmed.map(toPassportSkill),
    counts: {
      confirmed: confirmed.length,
      pending: proofs.filter((p) => p.status === "pending").length,
      disputed: proofs.filter((p) => p.status === "declined").length,
    },
    readOnly,
  };
}
