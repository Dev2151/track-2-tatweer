// The API contract. These types are the only thing the screens know about the
// back end. Keep them in step with server/src/domain/types.ts and
// server/src/service.ts.

export type Area =
  | "Madinat Zayed"
  | "Ruwais"
  | "Liwa"
  | "Ghayathi"
  | "Al Sila";

export type Category = "Events" | "Hospitality" | "Logistics" | "Media" | "Community";

export type Level = "Assisted" | "Worked alone" | "Led others";

export interface Supervisor {
  name: string;
  role: string;
  org: string;
}

export interface Shift {
  id: string;
  role: string;
  event: string;
  date: string;
  start: string;
  end: string;
  area: Area;
  category: Category;
  rate: number;
  slots: number;
  blurb: string;
  skills: string[];
  supervisor: Supervisor;
}

export interface Application {
  shiftId: string;
  status: "applied" | "completed";
  appliedAt: string;
}

export interface Worker {
  name: string;
  age: number;
  area: Area;
  school: string;
  tagline: string;
  phone: string;
}

export interface Proof {
  id: string;
  workerName: string;
  workerArea: Area;
  shiftId: string;
  skill: string;
  statement: string;
  level: Level;
  status: "pending" | "confirmed" | "declined";
  supervisor: Supervisor;
  createdAt: string;
  confirmedAt?: string;
  confirmedBy?: Supervisor;
  witnessNote?: string;
}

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

// One reply with everything the worker screens need.
export interface Bootstrap {
  worker: Worker;
  shifts: Shift[];
  supervisors: Supervisor[];
  actingSupervisor: string;
  applications: Application[];
  appliedIds: string[];
  completedShifts: Shift[];
  workableShifts: Shift[];
  myProofs: Proof[];
  verified: Proof[];
  pending: Proof[];
  inbox: Proof[];
  history: Proof[];
  counts: { inbox: number; confirmed: number; declined: number };
  passport: Passport;
  passportNumber: string;
}

export interface ExtractedProof {
  skill: string;
  statement: string;
  level: Level;
  matchedSkillScore: number;
  skillMatched: boolean;
  levelMatched: boolean;
}

// One word that changed, from the statement model.
export interface StatementFix {
  said: string;
  write: string;
}

// The JSON record of the words that were said. The model keeps the words one
// to one: it adds no word and drops none.
export interface StatementRecord {
  said: string;
  text: string;
  words: number;
  fixes: StatementFix[];
  changed: boolean;
  verified: boolean;
  reason?: string;
}

// The reply of POST /api/extract. record is null when the model is not there.
export interface ExtractReply extends ExtractedProof {
  record: StatementRecord | null;
}
