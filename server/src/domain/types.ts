// Plain data types. No React, no browser API. Any front end can use them.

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
  date: string; // ISO date
  start: string;
  end: string;
  area: Area;
  category: Category;
  rate: number; // AED per hour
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
  // The supervisor who actually confirmed it. Older saved data has none.
  confirmedBy?: Supervisor;
  witnessNote?: string;
}

export interface Worker {
  name: string;
  age: number;
  area: Area;
  school: string;
  tagline: string;
  phone: string;
}

export interface State {
  worker: Worker;
  applications: Application[];
  proofs: Proof[];
  // Demo control: which named supervisor the supervisor screen acts as.
  actingSupervisor: string;
}
