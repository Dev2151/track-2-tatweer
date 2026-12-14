# Shawarma (Sha)

**Live demo:** https://dev2151.github.io/track-2-tatweer/
**Hosted API:** https://shawarma-api-iwfj.onrender.com/api (Render free plan, sleeps after 15 min idle)
**Repo:** https://github.com/Dev2151/track-2-tatweer

A hiring app for seasonal youth work in Al Dhafra (الظفرة), UAE (ages 15-21). It turns short event shifts into witness-confirmed proof of skill that employers can read.

![Two phones: the find-a-shift home screen and the say-what-you-did proof screen](assets/two-phones.jpg)

Read the full proposal: [Shawarma.md](Shawarma.md). Progress notes: [PROGRESS.md](PROGRESS.md).

## 1. Problem

Seasonal events create real work and real skills, but the record disappears when the event ends. A young worker leaves with a payment note or a chat message, not a clear record of what they did. A supervisor may remember the worker was helpful, but that memory never becomes a shareable record. A conventional CV is hard to build from brief, informal shifts. The result is an evidence gap between doing the work and being able to show it.

## 2. Solution

Shawarma captures the work at the end of the shift, when it is fresh. The worker speaks a short voice note in Arabic or English about what they did. A rule turns the words into a skill, a level and a short statement. The worker reviews the draft before sending it. The supervisor who ran the shift confirms or declines the request. A confirmed skill goes on a shareable Proof-of-Work Passport, with a CV-ready summary.

The app does not rate the worker. A named witness does. Each passport entry names the confirming supervisor and their role.

### How it works

```mermaid
flowchart LR
    A[Worker speaks voice note] --> B[Draft skill + level]
    B --> C[Worker reviews]
    C --> D[Supervisor confirms]
    D --> E[Proof-of-Work Passport]
    E --> F[Share link or CV summary]
```

1. SPEAK. After a shift, the worker records a short voice note. On-device processing drafts a description and skill tags. The worker edits or rejects them.
2. VERIFY. The app makes a one-time code for that shift record. The supervisor scans it, reviews the details and confirms only what they observed. The confirmation is timestamped and tied to that record.
3. SHARE. Confirmed records build a worker-controlled Proof-of-Work Passport. The worker chooses which records to share, and can make a read-only link or a CV summary.

Screens in the demo: Home, Shifts (six sample shifts, search and filter, apply), Path (pick a completed shift, speak or type the proof), Verify (supervisor view, confirm or decline, demo switch for the acting supervisor), Passport (confirmed skills only, copy link, read aloud, save as PDF).

The demo has two parts: a Node API in `server/` and a React front end in `demo-app/`. They talk over HTTP, so the screens can be replaced without a new back end. All data is sample data, and the server saves it.

The API is on a public address for the live demo. The free plan sleeps after 15 minutes with no request, so open the demo once before the judges look.

## 3. Who it is for

- Young workers (15 to 21) in Al Dhafra who take short shifts at festivals and events.
- Supervisors who ran a shift and can confirm what a worker did.
- Employers who need concrete examples of a candidate's experience, not broad claims.

## 4. Tech stack

```mermaid
flowchart TB
    subgraph Frontend
        R[React + Vite]
        V[Browser Speech API / Whisper-tiny]
    end
    subgraph Backend
        N[Node 22 + TypeScript]
        S[(JSON store)]
    end
    R <-->|HTTP /api| N
    N --> S
```

- Back end: Node 22.18+, TypeScript run directly by Node, no dependencies. State, rules, sample data, extraction, state machine, selectors, passport, store and HTTP paths.
- Front end: React + Vite (TypeScript), in `demo-app/`.
- Optional statement model: a fork of Cactus Compute's Needle (`Dev2151/track2tatweer`) that capitalises and punctuates the spoken words. Optional; the app works without it.
- Voice: browser speech API (Arabic `ar-SA`, English `en-US`) plus local Whisper-tiny in the browser (downloads once, with progress bar and fallback).
- Language switch: English and Arabic, sets page language and text direction, saves the choice.
- Hosting: GitHub Pages for the front end, Render free plan for the API (`render.yaml`).
- Tests: 40 server tests (`npm test` in `server/`) cover the extraction rule, local date, selectors, state machine, passport, statement bridge and every API path. Build: `tsc -b && vite build` passes.

## 5. How to run it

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

## 6. Proof and simulations

These are measured checks, not claims. All run from the repo as-is.

| Check | Command | Result |
|---|---|---|
| Server tests | `npm test` (in `server/`) | 40 tests, 40 pass, 0 fail |
| TypeScript build | `tsc -b` | no errors |
| Front-end build | `vite build` | 53 modules, built in |
| Voice flow | browser speech API (ar-SA, en-US) + Whisper-tiny | downloads once, progress bar, fallback |
| Supervisor flow | confirm / decline with timestamp | tied to the record |

The flow is simulated end to end in the demo: a worker speaks, a draft is made, a supervisor confirms, and a passport is shared. No real user accounts are used; all data is sample data saved by the server.

## 7. Sources and citations (claim -> source)

Real sources for the claims. Links open in a normal browser; the ILO and OECD PDFs load directly.

| Claim in this project | What the source says | Source |
|---|---|---|
| Liwa Dates Festival ran 10 days, 14-23 July, in Liwa City, about 80,000 visitors, 465 farmers | Official event figures | [WAM, 24 July 2026](https://www.wam.ae/en/article/c1dski4-22nd-edition-liwa-dates-festival-successfully) |
| Same figures | Official Abu Dhabi media office | [Abu Dhabi Media Office, 26 July 2026](https://www.mediaoffice.abudhabi/en/arts-culture/22nd-liwa-dates-festival-attracts-record-breaking-participation-and-visitor-numbers/) |
| Al Dhafra Festival runs five stages, 27 Oct 2026 to 13 Jan 2027, prizes above AED 97 m | Official event figures | [Abu Dhabi Media Office](https://www.mediaoffice.abudhabi/en/arts-culture/under-patronage-of-uae-president-20th-al-dhafra-festival-to-begin-october-27/) |
| Micro-credentials lift employment and wages for young people, but not on their own; related work experience is the other route | Supports and limits our claim | [ILO, 2025](https://www.ilo.org/sites/default/files/2025-04/Microcredentials%20for%20youth%20and%20work.pdf) |
| Digital badges helped workers with short work experience most; no effect on those with none | Cuts against a credential alone | [OECD, 2023](https://www.oecd.org/content/dam/oecd/en/publications/reports/2023/03/micro-credentials-for-lifelong-learning-and-employability_13dd81a9/9c4b7b68-en.pdf) |
| Seasonal events and youth work in the UAE | Government | [MOHRE](https://www.mohre.gov.ae/en/home.aspx) |
| Youth employment in the Arab States / UAE | ILO | [ILO Arab States - United Arab Emirates](https://www.ilo.org/regions-and-countries/arab-states/united-arab-emirates) |
| Marine and coastal environment in Abu Dhabi / Al Dhafra | EAD | [Environment Agency Abu Dhabi (EAD)](https://www.ead.gov.ae/en) |

What this means for Shawarma:
- The Liwa Dates Festival and the Al Dhafra Festival are the days and the crowds our workers would be working. That is what makes the Al Dhafra link real rather than stated.
- The ILO and OECD papers cut both ways. They support that proven work helps. They also say a credential alone does not get a job. Shawarma asks for a named supervisor, not a badge, because of that.

All Shawarma adoption numbers in this README are measures to collect, not results we have.

## 8. Scalability and cost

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

## 9. Impact (how we will measure it)

These are measures to collect, not results we have:
- Proofs confirmed per week.
- Share of proofs confirmed by a named supervisor.
- Workers who reuse the passport for a second application.

The unit's own log would record: each proof request, the supervisor's confirm/decline decision with timestamp, and the passport share events. These are measures. This repo does not claim measured adoption.

## 10. Screenshots

English screen:

![English screen](assets/screenshot-en.jpg)

Arabic screen (RTL):

![Arabic screen](assets/screenshot-ar.jpg)

## 11. Team and licence

- Dev2151, github.com/Dev2151
- ehenyi-cpu, github.com/ehenyi-cpu

Apache 2.0. Copyright 2026 Dev2151, contributors Dev2151 and ehenyi-cpu. See [LICENSE](LICENSE).
