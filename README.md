<a id="top"></a>

<div align="center">

<img src="assets/two-phones.jpg" alt="Two phones: the find-a-shift home screen and the say-what-you-did proof screen" width="640">

# 🌯 SHAWARMA &nbsp;`SHA`

**A hiring app for seasonal youth work in Al Dhafra (الظفرة), UAE.**<br>
It turns short event shifts into witness-confirmed proof of skill that employers can read.

![Demo](https://img.shields.io/badge/LIVE-DEMO-000000?style=for-the-badge&labelColor=000000&color=000000)
![Ages](https://img.shields.io/badge/AGES-15_to_21?style=for-the-badge&labelColor=000000&color=f1eee6)
![Stack](https://img.shields.io/badge/STACK-REACT_·_VITE_·_TS?style=for-the-badge&labelColor=000000&color=f1eee6)
![License](https://img.shields.io/badge/LICENSE-APACHE_2.0?style=for-the-badge&labelColor=000000&color=f1eee6)

**[▶ Live demo](https://dev2151.github.io/track-2-tatweer/)** &nbsp;·&nbsp; **[Proposal](Shawarma.md)** &nbsp;·&nbsp; **[Progress](PROGRESS.md)** &nbsp;·&nbsp; **[Run it](RUN.md)** &nbsp;·&nbsp; **[Repo](https://github.com/Dev2151/track-2-tatweer)**

<sub>**Run it locally:** see [RUN.md](RUN.md). Windows: double-click `run.bat`. Mac or Linux: `sh run.sh`. Then open http://127.0.0.1:8000/.</sub>

</div>

<br>

<table>
<tr>
<td align="center" width="33%"><h3>🎙️ SPEAK</h3>Record a short voice note after the shift, in Arabic or English.</td>
<td align="center" width="33%"><h3>✅ VERIFY</h3>The supervisor who ran the shift confirms or declines.</td>
<td align="center" width="33%"><h3>🔗 SHARE</h3>Confirmed skills build a passport with a read-only link.</td>
</tr>
</table>

> Read the full proposal: [Shawarma.md](Shawarma.md). Progress notes: [PROGRESS.md](PROGRESS.md).

## Contents

- [1. Problem](#1-problem)
- [2. Solution](#2-solution)
- [3. Who it is for](#3-who-it-is-for)
- [4. Tech stack](#4-tech-stack)
- [5. How to run it](#5-how-to-run-it)
- [6. Proof and simulations](#6-proof-and-simulations)
- [7. Sources and citations (claim -> source)](#7-sources-and-citations-claim---source)
- [8. Scalability and cost](#8-scalability-and-cost)
- [9. Impact (how we will measure it)](#9-impact-how-we-will-measure-it)
- [10. Screenshots](#10-screenshots)
- [11. Team and licence](#11-team-and-licence)

---

## 1. Problem

Seasonal events create real work and real skills, but the record disappears when the event ends. A young worker leaves with a payment note or a chat message, not a clear record of what they did. A supervisor may remember the worker was helpful, but that memory never becomes a shareable record. A conventional CV is hard to build from brief, informal shifts. The result is an evidence gap between doing the work and being able to show it.

<div align="right"><sub><a href="#top">↑ back to top</a></sub></div>

## 2. Solution

Shawarma captures the work at the end of the shift, when it is fresh. The worker speaks a short voice note in Arabic or English about what they did. A rule turns the words into a skill, a level and a short statement. The worker reviews the draft before sending it. The supervisor who ran the shift confirms or declines the request. A confirmed skill goes on a shareable Proof-of-Work Passport, with a CV-ready summary.

> [!IMPORTANT]
> **The app does not rate the worker. A named witness does.** Each passport entry names the confirming supervisor and their role.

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

The demo is one static site. The React front end in `demo-app/` holds the rules too, in `demo-app/src/local/`: the sample data, the extraction rule, the state machine, the passport and the share links. There is no server and no network request, so the site works from GitHub Pages alone. All data is sample data, and it starts fresh when the page loads.

<div align="right"><sub><a href="#top">↑ back to top</a></sub></div>

## 3. Who it is for

- Young workers (15 to 21) in Al Dhafra who take short shifts at festivals and events.
- Supervisors who ran a shift and can confirm what a worker did.
- Employers who need concrete examples of a candidate's experience, not broad claims.

<div align="right"><sub><a href="#top">↑ back to top</a></sub></div>

## 4. Tech stack

```mermaid
flowchart TB
    subgraph Site[One static site]
        R[React + Vite]
        L[Rules in the browser]
        V[Browser Speech API / Whisper-tiny]
    end
    R --> L
    R --> V
```

- One site: React + Vite (TypeScript) in `demo-app/`. The rules run in the browser, in `demo-app/src/local/`: state, sample data, extraction, state machine, selectors, passport, store and the paths the screens call.
- No server, no API address, no hosting account. GitHub Pages serves the built files.
- Statement text: the words stay as the worker said them. The optional statement model is not part of this site.
- Voice: browser speech API (Arabic `ar-SA`, English `en-US`) plus local Whisper-tiny in the browser (downloads once, with progress bar and fallback).
- Language switch: English and Arabic, sets page language and text direction, saves the choice.
- Hosting: GitHub Pages only.
- Tests: 20 tests (`npm test` in `demo-app/`) cover the extraction rule, local date, selectors, state machine and passport. Build: `tsc -b && vite build` passes.

<div align="right"><sub><a href="#top">↑ back to top</a></sub></div>

## 5. How to run it

The demo is one process.

```
cd demo-app
npm install
npm run dev      # http://127.0.0.1:3001
```

`npm test` runs the 20 tests. A pass looks like `tests 20, pass 20, fail 0`.

To build the front end:

```
cd demo-app
npm run build    # tsc -b && vite build
```

A pass looks like `built in` with no TypeScript errors.

> [!TIP]
> To put the site online, push to `main`. The Rebuild demo site workflow builds `demo-app/` into `app/`, and GitHub Pages serves it.

<div align="right"><sub><a href="#top">↑ back to top</a></sub></div>

## 6. Proof and simulations

> [!NOTE]
> These are measured checks, not claims. All run from the repo as-is.

| Check | Command | Result |
|---|---|---|
| Rules tests | `npm test` (in `demo-app/`) | 20 tests, 20 pass, 0 fail |
| TypeScript build | `tsc -b` | no errors |
| Front-end build | `vite build` | built in, no errors |
| Voice flow | browser speech API (ar-SA, en-US) + Whisper-tiny | downloads once, progress bar, fallback |
| Supervisor flow | confirm / decline with timestamp | tied to the record |

> [!NOTE]
> The flow is simulated end to end in the demo: a worker speaks, a draft is made, a supervisor confirms, and a passport is shared. No real user accounts are used; all data is sample data in the page.

<div align="right"><sub><a href="#top">↑ back to top</a></sub></div>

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

> [!WARNING]
> All Shawarma adoption numbers in this README are measures to collect, not results we have.

<div align="right"><sub><a href="#top">↑ back to top</a></sub></div>

## 8. Scalability and cost

What is shared (one copy for all visitors):
- The built site: one bundle from `demo-app/`, served by GitHub Pages.
- The sample data and the rules (`demo-app/src/local/`).
- The i18n dictionary (`demo-app/src/ui/i18n.ts`).

What is per visitor:
- The demo state lives in the browser tab and starts fresh on reload.
- Language choice and text direction (`localStorage` key `shawarma.lang.v2`).
- In-browser speech and Whisper model cache.
- The demo has no user accounts.

What has to change for a real user account:
- Add authentication and per-user data storage (not in this demo).
- Move from the in-browser store to a database.
- Add per-supervisor identity instead of the demo supervisor switch.

Cost table per 1,000 proofs (model, demo scale):

| Item | Cost |
|---|---:|
| Front-end hosting (GitHub Pages) | 0 (free tier) |
| Storage (in the browser) | 0 |
| Domain (optional) | not included |
| Total infra per 1,000 proofs | 0 AED / 0 USD at demo scale |

> [!NOTE]
> This is a demo. Real accounts and a database would add cost; those are not priced here because they are not built.

<div align="right"><sub><a href="#top">↑ back to top</a></sub></div>

## 9. Impact (how we will measure it)

> [!WARNING]
> These are measures to collect, not results we have:


- Proofs confirmed per week.
- Share of proofs confirmed by a named supervisor.
- Workers who reuse the passport for a second application.

The unit's own log would record: each proof request, the supervisor's confirm/decline decision with timestamp, and the passport share events. These are measures. This repo does not claim measured adoption.

<div align="right"><sub><a href="#top">↑ back to top</a></sub></div>

## 10. Screenshots

<table>
<tr>
<td align="center" width="50%"><b>English</b><br><br><img src="assets/screenshot-en.jpg" alt="English screen"></td>
<td align="center" width="50%"><b>Arabic (RTL)</b><br><br><img src="assets/screenshot-ar.jpg" alt="Arabic screen"></td>
</tr>
</table>

<div align="right"><sub><a href="#top">↑ back to top</a></sub></div>

## 11. Team and licence

| | |
| --- | --- |
| **Dev2151** | [github.com/Dev2151](https://github.com/Dev2151) |
| **ehenyi-cpu** | [github.com/ehenyi-cpu](https://github.com/ehenyi-cpu) |

Apache 2.0. Copyright 2026 Dev2151, contributors Dev2151 and ehenyi-cpu. See [LICENSE](LICENSE).

---

<div align="center">

<sub>**Shawarma (Sha)** · Track 2 · December 2026 · Apache 2.0<br>Dev2151 &amp; ehenyi-cpu</sub>

</div>
