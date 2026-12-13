import type { Shift, State, Area } from "./types.ts";

export const AREAS: Area[] = [
  "Madinat Zayed",
  "Ruwais",
  "Liwa",
  "Ghayathi",
  "Al Sila",
];

export const CATEGORIES = [
  "Events",
  "Hospitality",
  "Logistics",
  "Media",
  "Community",
] as const;

export const shifts: Shift[] = [
  {
    id: "s1",
    role: "Event set-up crew",
    event: "Al Dhafra Camel Festival — opening weekend",
    date: "2026-12-18",
    start: "14:00",
    end: "21:00",
    area: "Madinat Zayed",
    category: "Events",
    rate: 30,
    slots: 12,
    blurb:
      "Build the welcome area before gates open: tables, shade, signage and water stations. You work in pairs with a crew lead.",
    skills: ["Event set-up", "Working in a team", "Safety checks"],
    supervisor: {
      name: "Ali Al Marri",
      role: "Events lead",
      org: "Al Dhafra Events Office",
    },
  },
  {
    id: "s2",
    role: "Guest welcome and queue care",
    event: "Liwa Date Festival — family nights",
    date: "2026-12-22",
    start: "17:00",
    end: "23:00",
    area: "Liwa",
    category: "Hospitality",
    rate: 32,
    slots: 8,
    blurb:
      "Welcome families, guide queues and answer simple questions in Arabic and English. No experience needed; briefing is provided.",
    skills: ["Guest welcome", "Crowd flow", "Speaking with visitors"],
    supervisor: {
      name: "Fatima Al Ketbi",
      role: "Stage manager",
      org: "Liwa Culture Committee",
    },
  },
  {
    id: "s3",
    role: "Market stall assistant",
    event: "Ruwais Winter Market",
    date: "2027-01-09",
    start: "16:00",
    end: "22:00",
    area: "Ruwais",
    category: "Hospitality",
    rate: 28,
    slots: 6,
    blurb:
      "Help local sellers with stock, prices and card payments. Good first job for anyone who likes talking to people.",
    skills: ["Cash and card handling", "Stock display", "Customer care"],
    supervisor: {
      name: "Hind Al Zaabi",
      role: "Market coordinator",
      org: "Ruwais Community Hub",
    },
  },
  {
    id: "s4",
    role: "Stage and sound assistant",
    event: "Ghayathi Youth Showcase",
    date: "2027-01-16",
    start: "10:00",
    end: "19:00",
    area: "Ghayathi",
    category: "Media",
    rate: 35,
    slots: 4,
    blurb:
      "Run cables, check microphones and help acts move on and off stage. The stage manager teaches you the basics on the day.",
    skills: ["Sound check", "Cue calling", "Backstage support"],
    supervisor: {
      name: "Khalid Al Hammadi",
      role: "Technical director",
      org: "Ghayathi Youth Centre",
    },
  },
  {
    id: "s5",
    role: "Desert clean-up volunteer (paid stipend)",
    event: "Al Sila coastal clean-up",
    date: "2027-01-23",
    start: "07:00",
    end: "12:00",
    area: "Al Sila",
    category: "Community",
    rate: 25,
    slots: 20,
    blurb:
      "Work in teams along the shore, sort waste and record what you collect. Stipend paid at the end of the day.",
    skills: ["Team logistics", "Waste sorting", "Record keeping"],
    supervisor: {
      name: "Noura Al Mansoori",
      role: "Programme officer",
      org: "Al Dhafra Environment Group",
    },
  },
  {
    id: "s6",
    role: "Delivery and stock runner",
    event: "Madinat Zayed Sports Weekend",
    date: "2027-02-06",
    start: "08:00",
    end: "16:00",
    area: "Madinat Zayed",
    category: "Logistics",
    rate: 30,
    slots: 10,
    blurb:
      "Move water, kits and equipment between pitches. You need to be comfortable on your feet for a full shift.",
    skills: ["Stock handling", "Time keeping", "Route planning"],
    supervisor: {
      name: "Saif Al Dhaheri",
      role: "Operations officer",
      org: "Al Dhafra Sports Council",
    },
  },
];

export const seedState: State = {
  worker: {
    name: "Mariam Al Hosani",
    age: 19,
    area: "Madinat Zayed",
    school: "Al Dhafra Secondary School",
    tagline: "Event crew. Set-up, guest welcome and backstage support.",
    phone: "+971 50 000 0000",
  },
  applications: [
    { shiftId: "s2", status: "completed", appliedAt: "2026-12-01" },
    { shiftId: "s4", status: "completed", appliedAt: "2026-11-20" },
    { shiftId: "s1", status: "applied", appliedAt: "2026-12-08" },
  ],
  actingSupervisor: "Ali Al Marri",
  proofs: [
    {
      id: "p-seed-1",
      workerName: "Mariam Al Hosani",
      workerArea: "Madinat Zayed",
      shiftId: "s2",
      skill: "Crowd flow",
      statement:
        "I guided about 300 visitors through the family night. When the main queue blocked the exit, I split it into two lines and asked a second steward to hold the stroller lane. No one was turned away.",
      level: "Worked alone",
      status: "confirmed",
      supervisor: {
        name: "Fatima Al Ketbi",
        role: "Stage manager",
        org: "Liwa Culture Committee",
      },
      createdAt: "2026-12-02",
      confirmedAt: "2026-12-04",
      confirmedBy: {
        name: "Fatima Al Ketbi",
        role: "Stage manager",
        org: "Liwa Culture Committee",
      },
      witnessNote:
        "Accurate. Mariam took the decision herself and kept the gate clear for the ambulance lane.",
    },
    {
      id: "p-seed-2",
      workerName: "Mariam Al Hosani",
      workerArea: "Madinat Zayed",
      shiftId: "s4",
      skill: "Sound check",
      statement:
        "I set up four microphones and checked each one with the stage manager. Two batteries were dead, so I replaced them before the first act. The opening went out on time.",
      level: "Assisted",
      status: "confirmed",
      supervisor: {
        name: "Khalid Al Hammadi",
        role: "Technical director",
        org: "Ghayathi Youth Centre",
      },
      createdAt: "2026-12-05",
      confirmedAt: "2026-12-06",
      confirmedBy: {
        name: "Khalid Al Hammadi",
        role: "Technical director",
        org: "Ghayathi Youth Centre",
      },
      witnessNote: "Correct. She spotted the dead batteries without being asked.",
    },
    {
      id: "p-seed-3",
      workerName: "Hamad Al Shamsi",
      workerArea: "Liwa",
      shiftId: "s2",
      skill: "Guest welcome",
      statement:
        "I welcomed families at the east gate and gave directions in Arabic and English. I learned the site map in the first hour and helped an older visitor find the seated area.",
      level: "Worked alone",
      status: "pending",
      supervisor: {
        name: "Fatima Al Ketbi",
        role: "Stage manager",
        org: "Liwa Culture Committee",
      },
      createdAt: "2026-12-09",
    },
    {
      id: "p-seed-4",
      workerName: "Shamma Al Nuaimi",
      workerArea: "Ruwais",
      shiftId: "s3",
      skill: "Cash and card handling",
      statement:
        "I closed three stalls at the end of the market. I counted the float, matched the card receipts and handed the summary to the coordinator. The count matched on the first try.",
      level: "Worked alone",
      status: "pending",
      supervisor: {
        name: "Hind Al Zaabi",
        role: "Market coordinator",
        org: "Ruwais Community Hub",
      },
      createdAt: "2026-12-10",
    },
  ],
};
