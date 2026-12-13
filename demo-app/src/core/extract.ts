// Turn a spoken statement into a skill, a level and the statement text.
// The rule works on the sample vocabulary only, in English and in Arabic.
// It says when it does not know, so the screen can ask the worker to pick.

import type { Level, Shift } from "./types.ts";

export interface ExtractedProof {
  skill: string;
  statement: string;
  level: Level;
  matchedSkillScore: number;
  // False when no skill word was found. The screen must then ask the worker.
  skillMatched: boolean;
  // False when no level word was found. Keep the level the worker picked.
  levelMatched: boolean;
}

const ARABIC_DIACRITICS =
  /[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06dc\u06df-\u06e8\u06ea-\u06ed]/g;

const LEVEL_PATTERNS: { level: Level; words: string[] }[] = [
  {
    level: "Led others",
    words: [
      "led",
      "lead",
      "managed",
      "ran",
      "directed",
      "supervised",
      "قاد",
      "قدت",
      "اشرفت",
      "رأست",
      "درت",
    ],
  },
  {
    level: "Worked alone",
    words: [
      "alone",
      "myself",
      "independently",
      "solo",
      "بنفسي",
      "لوحدي",
      "وحدي",
      "بمفردي",
    ],
  },
  {
    level: "Assisted",
    words: [
      "assisted",
      "helped",
      "supported",
      "with",
      "team",
      "ساعدت",
      "ساعد",
      "ساعدني",
      "فريق",
      "مع",
    ],
  },
];

// Extra words for each sample skill, English and Arabic.
const SYNONYMS: Record<string, string[]> = {
  "Event set-up": ["setup", "tables", "shade", "signage", "water", "station", "اعداد", "تجهيز", "طاولات", "ظل", "لوحات", "ماء"],
  "Working in a team": ["team", "pairs", "crew", "فريق", "ثنائي", "طاقم"],
  "Safety checks": ["safety", "check", "hazard", "سلامة", "فحص", "خطر"],
  "Guest welcome": ["welcome", "families", "guide", "greet", "استقبال", "عائلات", "ارشاد", "ترحيب"],
  "Crowd flow": ["queue", "line", "crowd", "stroller", "gate", "split", "طابور", "صف", "حشد", "بوابة", "عربة", "تقسيم"],
  "Speaking with visitors": ["speaking", "visitors", "directions", "arabic", "english", "تحدث", "زوار", "اتجاهات", "عربي", "انجليزي"],
  "Cash and card handling": ["cash", "card", "receipts", "float", "count", "till", "نقد", "نقدي", "بطاقة", "فواتير", "صندوق", "عد"],
  "Stock display": ["stock", "display", "shelf", "مخزون", "عرض", "رف"],
  "Customer care": ["customer", "care", "help", "عميل", "رعاية", "مساعدة"],
  "Sound check": ["microphone", "sound", "cables", "batteries", "mic", "ميكروفون", "صوت", "اسلاك", "بطاريات"],
  "Cue calling": ["cue", "stage", "act", "opening", "اشارة", "مسرح", "فرقة", "افتتاح"],
  "Backstage support": ["backstage", "support", "كواليس", "دعم"],
  "Team logistics": ["logistics", "teams", "shore", "waste", "لوجستيات", "فرق", "ساحل", "نفايات"],
  "Waste sorting": ["waste", "sort", "recycle", "نفايات", "فرز", "تدوير"],
  "Record keeping": ["record", "keeping", "log", "تسجيل", "سجل", "دفتر"],
  "Stock handling": ["stock", "handling", "kits", "equipment", "مخزون", "حقائب", "معدات"],
  "Time keeping": ["time", "schedule", "وقت", "جدول"],
  "Route planning": ["route", "planning", "delivery", "مسار", "تخطيط", "توصيل"],
};

// Fold the letters Arabic speakers write in different ways, so one word form
// matches the others. Drop the short vowel marks.
export function norm(s: string): string {
  return s
    .toLowerCase()
    .replace(ARABIC_DIACRITICS, "")
    .replace(/[\u0623\u0625\u0622]/g, "\u0627")
    .replace(/\u0649/g, "\u064a")
    .replace(/\u0629/g, "\u0647")
    .replace(/[^a-z0-9\u0600-\u06ff\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokens(s: string): string[] {
  return norm(s).split(" ").filter(Boolean);
}

export function extractProof(transcript: string, shift: Shift | undefined): ExtractedProof {
  const text = transcript.trim();
  const words = tokens(text);

  // Pick the skill with the most token overlap, plus synonym hits.
  let bestSkill = shift?.skills[0] ?? "";
  let bestScore = 0;
  for (const sk of shift?.skills ?? []) {
    const skTokens = tokens(sk);
    let score = 0;
    for (const w of skTokens) {
      if (w.length < 3) continue;
      if (words.includes(w)) score += 2;
      // Only a longer word may match loosely: short words such as "and" sit
      // inside "handling" and would pick the wrong skill.
      else if (words.some((t) => t.length >= 4 && (t.includes(w) || w.includes(t)))) score += 1;
    }
    for (const syn of SYNONYMS[sk] ?? []) {
      // An Arabic word can carry a prefix (و، ب، ل، ال), so match the ends too.
      const s = norm(syn);
      if (words.some((t) => t === s || (s.length >= 3 && (t.endsWith(s) || t.startsWith(s))))) {
        score += 1;
      }
    }
    if (norm(text).includes(norm(sk))) score += 3;
    if (score > bestScore) {
      bestScore = score;
      bestSkill = sk;
    }
  }
  const skillMatched = bestScore > 0;

  // Pick a level from keyword hints.
  let level: Level = "Worked alone";
  let levelScore = 0;
  for (const { level: lvl, words: hints } of LEVEL_PATTERNS) {
    let s = 0;
    for (const w of hints) if (words.includes(norm(w))) s += 1;
    if (s > levelScore) {
      levelScore = s;
      level = lvl;
    }
  }

  return {
    skill: bestSkill,
    statement: text,
    level,
    matchedSkillScore: bestScore,
    skillMatched,
    levelMatched: levelScore > 0,
  };
}
