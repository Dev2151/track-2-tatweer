<a id="top"></a>

<div align="center">

# 🌯 SHAWARMA: WHAT WE ARE DOING, AND WHERE WE ARE

<sub>December 2026 · Track 2 · Team: Dev2151 and ehenyi-cpu</sub>

![Tests](https://img.shields.io/badge/TESTS-20_PASS?style=for-the-badge&labelColor=000000&color=000000)
![Fixed](https://img.shields.io/badge/ISSUES_FIXED-17?style=for-the-badge&labelColor=000000&color=f1eee6)
![Open](https://img.shields.io/badge/ISSUES_OPEN-8?style=for-the-badge&labelColor=000000&color=f1eee6)
![Stage](https://img.shields.io/badge/STAGE-DEMO?style=for-the-badge&labelColor=000000&color=f1eee6)

**[▶ Live demo](https://dev2151.github.io/track-2-tatweer/)** &nbsp;·&nbsp; **[Proposal](Shawarma.md)** &nbsp;·&nbsp; **[Progress](PROGRESS.md)** &nbsp;·&nbsp; **[Run it](RUN.md)** &nbsp;·&nbsp; **[Repo](https://github.com/Dev2151/track-2-tatweer)**

</div>

<br>

The proposal is in [`Shawarma.md`](Shawarma.md). The demo app is in `app/` and its source is in `demo-app/`.

| At a glance | |
| --- | --- |
| **Screens** | Home · Shifts · Path · Verify · Passport |
| **Rules tests** | 20 tests, 20 pass |
| **Bugs** | 17 fixed, 8 open (section 8) |
| **Used by real workers or supervisors** | Not yet |

## Contents

- [1. What we are doing](#1-what-we-are-doing)
- [2. What works now](#2-what-works-now)
- [3. What is sample data, and what is assumed](#3-what-is-sample-data-and-what-is-assumed)
- [4. What we tested](#4-what-we-tested)
- [5. What is not built](#5-what-is-not-built)
- [6. Progress so far](#6-progress-so-far)
- [7. Next four steps](#7-next-four-steps)
- [8. Bugs and issues found](#8-bugs-and-issues-found)
- [9. How to run it](#9-how-to-run-it)
- [10. How the site is built](#10-how-the-site-is-built)

---

## 1. What we are doing

A hiring app for seasonal youth work in Al Dhafra, for ages 15 to 21.

A worker takes a short event shift. After the shift, the worker speaks about what they did. A rule turns the words into a skill, a level and a short statement. The supervisor who ran the shift confirms or declines it. A confirmed skill goes on a shareable passport.

> [!IMPORTANT]
> **The app does not rate the worker. A named witness does.**

<div align="right"><sub><a href="#top">↑ back to top</a></sub></div>

## 2. What works now

The demo is one static site: React in `demo-app/`, with the rules in `demo-app/src/local/`. There is no server and no network request. All data is sample data, and it starts fresh when the page loads.

| Screen | What works now |
| --- | --- |
| Home | The problem, the promise, a sample confirmed proof card |
| Shifts | Six sample shifts. Search by role, event, skill or supervisor. Filter by area and type. Apply to a shift. |
| Path | Pick a completed shift, speak the proof, or type it. A rule fills the skill and the level from the words. The extracted result is shown before the worker sends it. The screen says when the rule found no skill word. |
| Verify | Supervisor view. A request shows the statement, the shift and the skill. The supervisor sets the level, adds a note, then confirms or declines. A demo switch picks which named supervisor is signed in. |
| Passport | The confirmed skills only. Copy link, read aloud, save as PDF. Copy link makes a token in the browser, so the link opens read-only. |

Other parts that work:

- Language switch, English and Arabic. It sets the page language and the text direction, and saves the choice.
- Voice input with the browser speech API. Arabic uses `ar-SA`, English uses `en-US`.
- Local speech-to-text with Whisper-tiny in the browser. It downloads once, shows a progress bar, and falls back to the browser API when it fails.
- The rule reads Arabic words as well as English words for the sample skills.
- The state lives in the browser tab. A reload starts again from the sample data.
- The screens and the rules are separate folders in one project. See section 10.

<div align="right"><sub><a href="#top">↑ back to top</a></sub></div>

## 3. What is sample data, and what is assumed

Sample data, not real users, not real shifts:

- Six shifts, five areas: Madinat Zayed, Ruwais, Liwa, Ghayathi and Al Sila.
- One worker: Mariam Al Hosani, 19, Madinat Zayed.
- One named supervisor for each shift, six in all, for example Ali Al Marri, events lead, and Fatima Al Ketbi, stage manager.
- Pay rates of 30 AED an hour, as a sample.

> [!WARNING]
> **Assumptions, not facts:**


- A supervisor will answer in 72 hours. This is a target, not a measured value.
- A rule can turn speech into a skill. It works on the sample vocabulary only.
- Employers will trust a witness-confirmed record. This is the question the pilot must answer.

<div align="right"><sub><a href="#top">↑ back to top</a></sub></div>

## 4. What we tested

| Test | Result | Who ran it |
| --- | --- | --- |
| Build | `tsc -b && vite build` passes, no error | machine |
| Rules and state | `npm test` in `demo-app/` passes, 20 tests: the extraction rule, the local date, the selectors, the state machine and the passport | machine (Buffy) |
| The screens with no server | Switched the acting supervisor, confirmed a request, sent a proof and made a share link, with the network idle. No console error. | machine (Buffy) |
| Whisper in the browser | The model loads, audio is decoded and transcribed, no console error | ehenyi-cpu |
| Real English speech | Whisper-tiny transcribed "How old is the Brooklyn Bridge?" exactly | ehenyi-cpu |
| Real Arabic speech, Jordanian dialect | Whisper-tiny and Whisper-base both give a weak result. The browser API stays the default for Arabic. | ehenyi-cpu |
| Language switch | Sets `lang` and `dir`, and saves the choice | ehenyi-cpu |
| Signed-in flow | Apply, speak, confirm and passport all run on sample data | ehenyi-cpu |
| Passport link | The link encodes and decodes the confirmed skills in a test. Not yet opened on a real second phone. | machine |
| Worker and supervisor use | Not done. No worker and no supervisor has used the app. | nobody |

<div align="right"><sub><a href="#top">↑ back to top</a></sub></div>

## 5. What is not built

> [!CAUTION]
> This is a demo. The gaps below are known and listed on purpose.

- No server, no accounts, no database. A real pilot needs one, because two phones must see the same proof.
- No login. The verify screen has a demo switch for the acting supervisor, so anyone can pick a supervisor and confirm.
- No SMS or push notice when a request arrives.
- No Arabic UI text yet. The switch changes direction and the speech language, but the labels stay in English.
- The passport link is a snapshot. A confirmation made after the link is copied does not appear in that link.
- No PDF file. Save as PDF uses the browser print dialog.
- No tests for the screens or the full flow. The tests cover the logic only.

<div align="right"><sub><a href="#top">↑ back to top</a></sub></div>

## 6. Progress so far

| Date | Step | Commit |
| --- | --- | --- |
| December | Proposal, site from parts, demo app with the five screens | first commits |
| December | Language switch, voice to JSON, read aloud | `ed47ba1` |
| December | Local Whisper speech-to-text option | `6bd8518` |
| December | Whisper progress bar and browser-API fallback | `238c259` |
| December | Extraction tests, bug fixes, rebuild workflow | this PR |
| December | Bug fixes, Arabic rule, shareable link, front end split from the logic | this PR |

**Live demo:** <https://dev2151.github.io/track-2-tatweer/>

<div align="right"><sub><a href="#top">↑ back to top</a></sub></div>

## 7. Next four steps

1. Translate the screen text to Arabic, not only the direction.
2. Add a server and a login, so a proof moves from one phone to another and the supervisor switch is not needed.
3. Send a notice to the supervisor when a request arrives.
4. Test with five real workers and two real supervisors in Al Dhafra, and write down what they say.

<div align="right"><sub><a href="#top">↑ back to top</a></sub></div>

## 8. Bugs and issues found

> [!NOTE]
> Found by reading the source and by running the build and the tests. No worker and no supervisor has used the app yet.

### 8.1 Fixed

| # | Problem | Fix | How it was checked |
| --- | --- | --- | --- |
| 1 | Every new date was 11 December 2026. | `core/date.ts` gives the local date. Applications, proofs and confirmations use it. | `date.test.ts` covers a 23:30 local time |
| 2 | "Copy link" opened the sample passport on another phone, not yours. | The link carries the confirmed skills in its address. The other phone shows a read-only passport. | `share.test.ts` encodes and decodes it |
| 3 | The empty inbox linked to `/path` with a plain `<a href>`, which left the app and gave 404. | It uses a router `Link`. | build |
| 4 | Arabic speech gave the wrong skill, because the rule matched English words only. | The rule has Arabic words for every sample skill, and folds the Arabic letter forms. It also says when it finds no skill word. | `extract.test.ts` covers two Arabic statements |
| 5 | The check said words but counted letters. | It counts words and needs 10. The message asks for about 20 words. | build |
| 6 | A worker could confirm their own proof. | Each request goes to the supervisor of that shift. The confirm button is off when the acting supervisor is the worker. The app still has no login. | `selectors.test.ts` |
| 7 | A confirmation was credited to the shift supervisor, not to the person who clicked. | The proof saves the person who confirmed it, and the passport shows that name. | `selectors.test.ts` (reducer) |
| 8 | The browser storage write had no try/catch. | Both the write and the read are guarded. The app keeps working in memory. | build |
| 9 | The 5 minute model timer was never cleared, and a worker error waited for it. | The timer is cleared, and a worker error fails the load at once. | build |
| 10 | The audio decoder asked for 16 kHz at the start, which some browsers refuse. | The context opens as it is, and the audio is resampled. The context always closes. | build |
| 11 | The dictation stop set state inside a state updater. | It reads the text from a ref. | build |
| 12 | `withdraw` was dead code. | Removed with the old store file. | build |
| 13 | Every passport showed `SHA-2F9K-04`. | Each worker gets a number from their name and area. | `selectors.test.ts` |
| 14 | "Reset demo data" cleared the demo on one click. | It asks first. | build |
| 15 | The voice picker read the voice list before the browser filled it. | It waits once for `voiceschanged`. | build |
| 16 | A stored state without `applications` crashed the app. | `loadState()` checks the shape and falls back to the seed. | build |
| 17 | The demo in `app/` was built from code that was not in the branch. | Rebuilt from the source, and the workflow rebuilds it after each change. | build output compared |

### 8.2 Open

| # | Problem | Where |
| --- | --- | --- |
| 18 | No login. Anyone can pick a supervisor in the demo switch and confirm, so self-confirmation is possible for the worker who also acts as a supervisor. A server and a login close this. | `core/app.ts` |
| 19 | Two open tabs overwrite each other, because the whole state is saved on every change. | `core/storage.ts` |
| 20 | You cannot mark an applied shift as worked. "Apply" only makes it "applied", so a new proof is possible only for the two shifts in the sample data. | `core/reducer.ts` |
| 21 | There is no service worker, so the app does not open offline, although the proposal says offline first. | build |
| 22 | The language switch changes the direction only. The labels stay in English. | `ui/` |
| 23 | The level guess uses keyword lists. Unusual wording gives no level, and the screen then keeps the level the worker picked. | `demo-app/src/local/domain/extract.ts` |
| 24 | An old passport link (`#/passport?d=...`) no longer opens. A link must be made again from the passport screen. | `demo-app/src/ui/pages/Passport.tsx` |
| 25 | Whisper-tiny is weak on Arabic speech. The browser API stays the default for Arabic. | `demo-app/src/adapters/whisper.ts` |

<div align="right"><sub><a href="#top">↑ back to top</a></sub></div>

## 9. How to run it

The demo is one process.

```
cd demo-app
npm install
npm run dev      # http://127.0.0.1:3001
```

**Tests**

```
cd demo-app
npm test         # 20 tests: the extraction rule, the date, the selectors, the state and the passport
```

**The live demo**

`app/` is the built site for GitHub Pages. There is nothing else to start, because
the rules run in the browser.

> [!TIP]
> Push to `main`. The **Rebuild demo site** workflow builds `demo-app/` into `app/`
and commits it. GitHub Pages then serves `app/`.

<div align="right"><sub><a href="#top">↑ back to top</a></sub></div>

## 10. How the site is built

The site is one project. The screens and the rules both live in `demo-app/`.

| Folder | What is in it |
| --- | --- |
| `demo-app/src/local/` | The rules: the types, the sample data, the date, the extraction rule, the state machine, the selectors, the passport, the store and the paths the screens call. No React. |
| `demo-app/tests/` | The tests of the rules. |
| `demo-app/src/api/` | The only link between the screens and the rules: one function for each path, and the types of the data. |
| `demo-app/src/ui/` | The React screens, the routing and the layout. |
| `demo-app/src/adapters/` | Browser services: speech output and local Whisper speech-to-text. |
| `demo-app/src/main.tsx` | The only file that mounts the app. |

The screens call the paths in `demo-app/src/api/endpoints.ts`. Each path is
answered in `demo-app/src/local/api.ts`, in the shape the server used to give.
No request leaves the page, so the site works on any static host.

---

<div align="center">

<sub>**Shawarma (Sha)** · Track 2 · December 2026 · Apache 2.0<br>Dev2151 &amp; ehenyi-cpu</sub>

</div>
