// The passport link carries its own data, so it opens on another phone with no
// server. Only confirmed skills go in the link, and the link is read-only.

import type { Level, State } from "./types.ts";
import { passportNumber, shiftById } from "./selectors.ts";

export interface SharedSkill {
  skill: string;
  level: Level;
  statement: string;
  event: string;
  date: string;
  supervisorName: string;
  supervisorRole: string;
  supervisorOrg: string;
  witnessNote?: string;
}

export interface SharedPassport {
  v: 1;
  name: string;
  age: number;
  area: string;
  school: string;
  tagline: string;
  number: string;
  skills: SharedSkill[];
}

function toBase64Url(bytes: Uint8Array): string {
  let text = "";
  for (const b of bytes) text += String.fromCharCode(b);
  return btoa(text).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(token: string): Uint8Array | null {
  try {
    const text = atob(token.replace(/-/g, "+").replace(/_/g, "/"));
    const out = new Uint8Array(text.length);
    for (let i = 0; i < text.length; i += 1) out[i] = text.charCodeAt(i);
    return out;
  } catch {
    return null;
  }
}

export function encodeShare(state: State): string {
  const skills: SharedSkill[] = state.proofs
    .filter((p) => p.status === "confirmed" && p.workerName === state.worker.name)
    .map((p) => {
      const shift = shiftById(p.shiftId);
      const by = p.confirmedBy ?? p.supervisor;
      return {
        skill: p.skill,
        level: p.level,
        statement: p.statement,
        event: shift?.event ?? "",
        date: p.confirmedAt || p.createdAt,
        supervisorName: by.name,
        supervisorRole: by.role,
        supervisorOrg: by.org,
        witnessNote: p.witnessNote,
      };
    });

  const payload: SharedPassport = {
    v: 1,
    name: state.worker.name,
    age: state.worker.age,
    area: state.worker.area,
    school: state.worker.school,
    tagline: state.worker.tagline,
    number: passportNumber(state.worker.name, state.worker.area),
    skills,
  };
  return toBase64Url(new TextEncoder().encode(JSON.stringify(payload)));
}

export function decodeShare(token: string | null | undefined): SharedPassport | null {
  if (!token) return null;
  const bytes = fromBase64Url(token);
  if (!bytes) return null;
  try {
    const data = JSON.parse(new TextDecoder().decode(bytes)) as SharedPassport;
    if (!data || data.v !== 1) return null;
    if (typeof data.name !== "string" || !Array.isArray(data.skills)) return null;
    if (!data.skills.every((s) => s && typeof s.skill === "string" && typeof s.statement === "string")) {
      return null;
    }
    return data;
  } catch {
    return null;
  }
}

// Keep the page address and the hash route, and put the data in the query.
export function shareUrl(href: string, token: string): string {
  const base = href.split("#")[0];
  return `${base}#/passport?d=${token}`;
}
