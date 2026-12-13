# Shawarma (Sha)

**Live demo: https://dev2151.github.io/track-2-tatweer/**  
**Hosted API: https://shawarma-api-iwfj.onrender.com** (Render free plan, sleeps after 15 min idle)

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

## 5. Live demo and API

- Live site: https://dev2151.github.io/track-2-tatweer/
- Hosted API: https://shawarma-api-iwfj.onrender.com/api (Render free plan, sleeps after 15 min idle)
- Repository: https://github.com/Dev2151/track-2-tatweer

## 6. Tech stack

- Back end: Node 22.18+, TypeScript run directly by Node, no dependencies. State, rules, sample data, extraction, state machine, selectors, passport, store and HTTP paths.
- Front end: React + Vite (TypeScript), in `demo-app/`.
- Optional statement model: a fork of Cactus Compute's Needle (`Dev2151/track2tatweer`) that capitalises and punctuates the spoken words. Optional; the app works without it.
- Voice: browser speech API (Arabic `ar-SA`, English `en-US`) plus local Whisper-tiny in the browser (downloads once, with progress bar and fallback).
- Language switch: English and Arabic, sets page language and text direction, saves the choice.
- Hosting: GitHub Pages for the front end, Render free plan for the API (`render.yaml`).
- Tests: 40 server tests (`npm test` in `server/`) cover the extraction rule, local date, selectors, state machine, passport, statement bridge and every API path. Build: `tsc -b && vite build` passes.

## 7. How to run it

The demo has two processes. Start the API first.

1. The API

```
cd server
npm start        # http://127.0.0.1:8787/api
```

The server needs Node 22.18 or newer. It has no dependencies, so there is no install step. `npm run dev` restarts on a file change. `npm test` runs the 40 tests. A pass looks like `tests 40, pass 40, fail 0`.

2. The front end

```
cd demo-app
npm install
npm run dev      # http://127.0.0.1:3001
```

The dev server sends `/api` to port 8787. Set `VITE_API_BASE` to use another address.

To build the front end:

```
cd demo-app
npm run build    # tsc -b && vite build
```

A pass looks like `built in` with no TypeScript errors and 53 modules.

To put the API online: on render.com choose New > Blueprint and pick this repository. `render.yaml` sets it up. Then set the repository variable `API_BASE` to the service address plus `/api`, and run the Rebuild demo site workflow. `server/README.md` has the same steps and the full endpoint list.

## 8. Sources and citations (claim -> source)

| Claim in this project | Source (checked 200) |
|---|---|
| Seasonal events and youth work in the UAE | [MOHRE (Ministry of Human Resources and Emiratisation)](https://www.mohre.gov.ae/en/home.aspx) |
| Youth employment in the Arab States / UAE | [ILO Arab States - United Arab Emirates](https://www.ilo.org/regions-and-countries/arab-states/united-arab-emirates) |
| Youth employment topic | [ILO youth employment](https://www.ilo.org/global/topics/youth-employment/lang--en/index.htm) |
| Liwa Date Festival, Al Dhafra (seasonal work, dates harvest) | [DCT Abu Dhabi - Liwa Date Festival](https://dct.gov.ae/en/events/partner.events/liwa.date.festival.aspx) |
| Al Dhafra Festival (heritage, seasonal work) | [DCT Abu Dhabi - Al Dhafra Festival](https://dct.gov.ae/en/events/partner.events/al.dhafra.festival.aspx) |
| Liwa Date Festival details, Al Dhafra | [Ruler's Representative Court - Al Dhafra Region](https://www.rrcdr.gov.ae/en/Media-Centre/Events/Liwa-Date-Festival) |
| Liwa International Festival in Al Dhafra | [WAM - Liwa International Festival 2027](https://www.wam.ae/en/article/c2szuiq-liwa-international-festival-2027-take-place-dhafra) |
| Marine and coastal environment in Abu Dhabi / Al Dhafra | [Environment Agency Abu Dhabi (EAD)](https://www.ead.gov.ae/en) |

Note: project statements about "seasonal work", "named supervisor", and "proof of skill" are design claims of this project, not measured results.

## 9. Scalability (more than one supervisor and more than one emirate)

What is shared (one copy for all visitors):
- The server state file and sample data (`server/src/data.ts`, `server/src/state.ts`).
- The extraction rule, state machine, selectors and passport logic (`server/src/*.ts`).
- The built front end bundle and the API paths (`demo-app/`, `server/src/http.ts`).
- The i18n dictionary (`demo-app/src/ui/i18n.ts`).

What is per visitor:
- Language choice and text direction (`localStorage` key `shawarma.lang.v2`).
- In-browser speech and Whisper model cache.
- Per-visitor data lives in the single server store; the demo has no user accounts.

What has to change for a real user account:
- Add authentication and per-user data storage (not in this demo).
- Move from the single JSON store to a database.
- Add per-supervisor identity instead of the demo supervisor switch.

Cost table per 1,000 proofs (model, demo scale):
| Item | Cost |
|---|---:|
| Front-end hosting (GitHub Pages) | 0 (free tier) |
| API hosting (Render free plan) | 0 (free tier, sleeps after 15 min idle) |
| Storage (single JSON file) | 0 |
| Domain (optional) | not included |
| Total infra per 1,000 proofs | 0 AED / 0 USD at demo scale |

Note: this is a demo. Real accounts and a database would add cost; those are not priced here because they are not built.

## 10. Impact (how we will measure it)

These are measures to collect, not results we have:
- Proofs confirmed per week.
- Share of proofs confirmed by a named supervisor.
- Workers who reuse the passport for a second application.

The unit's own log would record: each proof request, the supervisor's confirm/decline decision with timestamp, and the passport share events. These are measures. This repo does not claim measured adoption.

## 11. Screenshots

English screen:

![English screen](assets/screenshot-en.png)

Arabic screen (RTL):

![Arabic screen](assets/screenshot-ar.png)

## 12. Team and licence

- Dev2151, github.com/Dev2151
- ehenyi-cpu, github.com/ehenyi-cpu

Apache 2.0. Copyright 2026 Dev2151, contributors Dev2151 and ehenyi-cpu. See [LICENSE](LICENSE).