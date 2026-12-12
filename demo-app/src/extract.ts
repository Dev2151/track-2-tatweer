import type { Level, Shift } from "./types";

export interface ExtractedProof {
  skill: string;
  statement: string;
  level: Level;
  matchedSkillScore: number;
}

const LEVEL_PATTERNS: { level: Level; words: string[] }[] = [
  { level: "Led others", words: ["led", "lead", "managed", "ran", "directed", "supervised"] },
  { level: "Worked alone", words: ["alone", "myself", "by myself", "independently", "solo"] },
  { level: "Assisted", words: ["assisted", "helped", "supported", "with", "team"] },
];

function norm(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9\u0600-\u06ff\s]/g, " ").replace(/\s+/g, " ").trim();
}

function tokens(s: string): string[] {
  return norm(s).split(" ").filter(Boolean);
}

export function extractProof(transcript: string, shift: Shift | undefined): ExtractedProof {
  const text = transcript.trim();
  const tTokens = tokens(text);

  // Extra words that point at each skill, for the seed shifts.
  const SYNONYMS: Record<string, string[]> = {
    "Event set-up": ["setup", "tables", "shade", "signage", "water", "station"],
    "Working in a team": ["team", "pairs", "crew"],
    "Safety checks": ["safety", "check", "hazard"],
    "Guest welcome": ["welcome", "families", "guide", "greet"],
    "Crowd flow": ["queue", "line", "crowd", "stroller", "gate", "split"],
    "Speaking with visitors": ["speaking", "visitors", "directions", "arabic", "english"],
    "Cash and card handling": ["cash", "card", "receipts", "float", "count", "till"],
    "Stock display": ["stock", "display", "shelf"],
    "Customer care": ["customer", "care", "help"],
    "Sound check": ["microphone", "sound", "cables", "batteries", "mic"],
    "Cue calling": ["cue", "stage", "act", "opening"],
    "Backstage support": ["backstage", "support"],
    "Team logistics": ["logistics", "teams", "shore", "waste"],
    "Waste sorting": ["waste", "sort", "recycle"],
    "Record keeping": ["record", "keeping", "log"],
    "Stock handling": ["stock", "handling", "kits", "equipment"],
    "Time keeping": ["time", "schedule"],
    "Route planning": ["route", "planning", "delivery"],
  };

  // Pick the skill with the most token overlap, plus synonym hits.
  let bestSkill = shift?.skills[0] ?? "";
  let bestScore = -1;
  for (const sk of shift?.skills ?? []) {
    const skTokens = tokens(sk);
    let score = 0;
    for (const w of skTokens) {
      if (w.length < 3) continue;
      if (tTokens.includes(w)) score += 2;
      else if (tTokens.some((t) => t.length >= 3 && (t.includes(w) || w.includes(t)))) score += 1;
    }
    for (const syn of SYNONYMS[sk] ?? []) {
      if (tTokens.includes(syn)) score += 1;
    }
    if (norm(text).includes(norm(sk))) score += 3;
    if (score > bestScore) {
      bestScore = score;
      bestSkill = sk;
    }
  }
  if (bestScore < 0) bestScore = 0;

  // Pick a level from keyword hints.
  let level: Level = "Worked alone";
  let levelScore = 0;
  for (const { level: lvl, words } of LEVEL_PATTERNS) {
    let s = 0;
    for (const w of words) if (tTokens.includes(w)) s += 1;
    if (s > levelScore) {
      levelScore = s;
      level = lvl;
    }
  }
  if (levelScore === 0) level = "Worked alone";

  return {
    skill: bestSkill,
    statement: text,
    level,
    matchedSkillScore: bestScore,
  };
}