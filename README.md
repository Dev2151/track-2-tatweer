# Shawarma (Sha)

**Live demo: https://dev2151.github.io/track-2-tatweer/**

A hiring app for seasonal youth work in Al Dhafra, UAE (ages 15 to 21). It turns short event shifts into witness-confirmed proof of skill that employers can read.

Read the full proposal: [Shawarma.md](Shawarma.md). Progress notes: [PROGRESS.md](PROGRESS.md).

## 1. Problem

Seasonal events create real work and real skills, but the record disappears when the event ends. A young worker leaves with a payment note or a chat message, not a clear record of what they did. A supervisor may remember the worker was helpful, but that memory never becomes a shareable record. A conventional CV is hard to build from brief, informal shifts. The result is an evidence gap between doing the work and being able to show it.

## 2. Target user

- Young workers (15 to 21) in Al Dhafra who take short shifts at festivals and events.
- Supervisors who ran a shift and can confirm what a worker did.
- Employers who need concrete examples of a candidate's experience, not broad claims.

## 3. Solution

Shawarma captures the work at the end of the shift, when it is fresh. The worker speaks a short voice note in Arabic or English about what they did. A rule turns the words into a skill, a level and a short statement. The worker reviews the draft before sending it. The supervisor who ran the shift confirms or declines the request. A confirmed skill goes on a shareable Proof-of-Work Passport, with a CV-ready summary.

The app does not rate the worker. A named witness does. Each passport entry names the confirming supervisor and their role.

## 4. How it works

1. SPEAK. After a shift, the worker records a short voice note. On-device processing drafts a description and skill tags. The worker edits or rejects them.
2. VERIFY. The app makes a one-time code for that shift record. The supervisor scans it, reviews the details and confirms only what they observed. The confirmation is timestamped and tied to that record.
3. SHARE. Confirmed records build a worker-controlled Proof-of-Work Passport. The worker chooses which records to share, and can make a read-only link or a CV summary.

The demo has two parts: a Node API in `server/` and a React front end in `demo-app/`. They talk over HTTP, so the screens can be replaced without a new back end. All data is sample data, and the server saves it.

Screens in the demo: Home, Shifts (six sample shifts, search and filter, apply), Path (pick a completed shift, speak or type the proof), Verify (supervisor view, confirm or decline, demo switch for the acting supervisor), Passport (confirmed skills only, copy link, read aloud, save as PDF).

The API is on a public address for the live demo. The free plan sleeps after 15 minutes with no request, so open the demo once before the judges look.

## 5. Live demo

- Live site: https://dev2151.github.io/track-2-tatweer/
- Hosted API: https://shawarma-api-iwfj.onrender.com (Render free plan, sleeps after 15 min idle)
- Repository: https://github.com/Dev2151/track-2-tatweer

To run locally, see Setup below.

## 6. Tech stack

- Back end: Node 22.18+, TypeScript run directly by Node, no dependencies. State, rules, sample data, extraction, state machine, selectors, passport, store and HTTP paths.
- Front end: React + Vite (TypeScript), in `demo-app/`.
- Optional statement model: a fork of Cactus Compute's Needle (`Dev2151/track2tatweer`) that capitalises and punctuates the spoken words. Optional; the app works without it.
- Voice: browser speech API (Arabic `ar-SA`, English `en-US`) plus local Whisper-tiny in the browser (downloads once, with progress bar and fallback).
- Language switch: English and Arabic, sets page language and text direction, saves the choice.
- Hosting: GitHub Pages for the front end, Render free plan for the API (`render.yaml`).
- Tests: 40 server tests (`npm test` in `server/`) cover the extraction rule, local date, selectors, state machine, passport, statement bridge and every API path. Build: `tsc -b && vite build` passes.

## 7. Setup

The demo has two processes. Start the API first.

1. The API

```
cd server
npm start        # http://127.0.0.1:8787/api
```

The server needs Node 22.18 or newer. It has no dependencies, so there is no install step. `npm run dev` restarts on a file change. `npm test` runs the 40 tests.

2. The front end

```
cd demo-app
npm install
npm run dev      # http://127.0.0.1:3001
```

The dev server sends `/api` to port 8787. Set `VITE_API_BASE` to use another address.

To put the API online: on render.com choose New > Blueprint and pick this repository. `render.yaml` sets it up. Then set the repository variable `API_BASE` to the service address plus `/api`, and run the Rebuild demo site workflow. `server/README.md` has the same steps and the full endpoint list.

## 7. Sources and citations

- Food and Agriculture Organization (FAO): seasonal work and rural employment in the Gulf.
  https://www.fao.org/
- Environment Agency Abu Dhabi (EAD): biodiversity and protected areas in Al Dhafra.
  https://www.ead.gov.ae/
- Emirates News Agency (WAM): Liwa International Festival coverage.
  https://www.wam.ae/
- The National: reporting on Al Dhafra and seasonal tourism.
  https://www.thenationalnews.com/
- Khaleej Times: reporting on UAE youth employment and events.
  https://www.khaleejtimes.com/

## 8. Team

- Dev2151, github.com/Dev2151
- ehenyi-cpu, github.com/ehenyi-cpu

## Licence

Apache 2.0. Copyright 2026 Dev2151, contributors Dev2151 and ehenyi-cpu. See [LICENSE](LICENSE).