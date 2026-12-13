# Shawarma: what we are doing, and where we are

December 2026. Track 2. Team: Dev2151 and ehenyi-cpu.

The proposal is in `Shawarma.md`. The demo app is in `app/` and its source is in `demo-app/`.

## 1. What we are doing

A hiring app for seasonal youth work in Al Dhafra, for ages 15 to 21.

A worker takes a short event shift. After the shift, the worker speaks about what they did. A rule turns the words into a skill, a level and a short statement. The supervisor who ran the shift confirms or declines it. A confirmed skill goes on a shareable passport.

The app does not rate the worker. A named witness does.

## 2. What works now

The demo runs as a static site with no server. All data is sample data in the browser.

| Screen | What works now |
| --- | --- |
| Home | The problem, the promise, a sample confirmed proof card |
| Shifts | Six sample shifts. Search by role, event, skill or supervisor. Filter by area and type. Apply to a shift. |
| Path | Pick a completed shift, speak the proof, or type it. A rule fills the skill and the level from the words. The extracted result is shown before the worker sends it. |
| Verify | Supervisor view. A request shows the statement, the shift and the skill. The supervisor sets the level, adds a note, then confirms or declines. |
| Passport | The confirmed skills only. Copy link, read aloud, save as PDF. |

Other parts that work:

- Language switch, English and Arabic. It sets the page language and the text direction, and saves the choice.
- Voice input with the browser speech API. Arabic uses `ar-SA`, English uses `en-US`.
- Local speech-to-text with Whisper-tiny in the browser. It downloads once, shows a progress bar, and falls back to the browser API when it fails.
- The state is saved in the browser under the key `shawarma.state.v1`.

## 3. What is sample data, and what is assumed

Sample data, not real users, not real shifts:

- Six shifts, five areas: Madinat Zayed, Ruwais, Liwa, Ghayathi and Al Sila.
- One worker: Mariam Al Hosani, 19, Madinat Zayed, Al Dhafra Secondary School.
- Four named supervisors. The verify screen always shows Ali Al Marri, events lead, even when a proof belongs to another supervisor.
- Pay rates of 30 AED an hour, as a sample.

Assumptions:

- A supervisor will answer in 72 hours. This is a target, not a measured value.
- A rule can turn speech into a skill. It works on the sample vocabulary only.
- Employers will trust a witness-confirmed record. This is the question the pilot must answer.

## 4. What we tested

| Test | Result |
| --- | --- |
| Build | `tsc -b && vite build` passes, no error |
| Extraction rule | 4 of 4 fixed transcripts give the expected skill and the expected level |
| Whisper in the browser | The model loads, audio is decoded and transcribed, no console error |
| Real English speech | Whisper-tiny transcribed "How old is the Brooklyn Bridge?" exactly |
| Real Arabic speech, Jordanian dialect | Whisper-tiny and Whisper-base both give a weak result. The browser API stays the default for Arabic. |
| Language switch | Sets `lang` and `dir`, and saves the choice |
| Signed-in flow | Apply, speak, confirm and passport all run on sample data |

## 5. What is not built

- No server, no accounts, no database. A real pilot needs one, because two phones must see the same proof.
- No SMS or push notice when a request arrives.
- No check that the supervisor is who they say they are.
- No Arabic UI text yet. The switch changes direction and the speech language, but the labels stay in English.
- No shareable link that opens on another phone with the same data. The copy-link button copies the address of the local page.
- No PDF file. Save as PDF uses the browser print dialog.
- No tests in the repo.

## 6. Progress so far

| Date | Step | Commit |
| --- | --- | --- |
| December | Proposal, site from parts, demo app with the five screens | first commits |
| December | Language switch, voice to JSON, read aloud | `ed47ba1` |
| December | Local Whisper speech-to-text option | `6bd8518` |
| December | Whisper progress bar and browser-API fallback | `238c259` |

The live demo is `https://dev2151.github.io/track-2-tatweer/`.

## 7. Next four steps

1. Translate the screen text to Arabic, not only the direction.
2. Add a server and a login, so a proof moves from one phone to another.
3. Send a notice to the supervisor when a request arrives.
4. Test with five real workers and two real supervisors in Al Dhafra, and write down what they say.

## 8. Bugs and issues found

I found these by reading the source. I did not click through the app or test on a phone.
Ranked by how visible they are.

### 8.1 Bad: a user or a judge will see these

| # | Problem | Where | Fix |
| --- | --- | --- | --- |
| 1 | Every new date is 11 December 2026. A shift you apply to, a proof you send and a confirmation all get this fixed date. | `store.tsx`, `PENDING_TIME` | Use the real date: `new Date().toISOString().slice(0, 10)`. |
| 2 | The passport "Copy link" button opens the sample passport on another phone, not yours. The link carries no data, so the other phone shows the seed worker, Mariam Al Hosani. | `Passport.tsx`, `share()` | Needs a server, or the record encoded in the link. |
| 3 | The empty inbox on the verify screen links to `/path` with a plain `<a href>`. The app lives under `/track-2-tatweer/`, so the link leaves the app and gives 404. | `Verify.tsx`, line 62 | Use `<Link to="/path">`. |
| 4 | Arabic speech gives the wrong skill. Whisper returns Arabic words, but the rule matches only English skill names and English level words. Every Arabic proof keeps the first skill and the level "Worked alone". | `extract.ts` | Add Arabic words to the match lists, or hide the skill guess when the language is Arabic. |
| 5 | The check says words but counts letters. A sentence of 20 letters passes, although the message asks for about 20 words. | `Path.tsx`, `onSubmit` | Count words, or change the message. |
| 6 | A worker can confirm their own proof. The verify screen has no login, so anyone can open it and confirm a request they just sent. The proposal says no self-verification. | `Verify.tsx` | Mark own requests, or hide them in the demo. |
| 7 | The confirmation is credited to the shift supervisor, not to the person who clicks. The screen always says Ali Al Marri, but the passport says "Confirmed by Fatima Al Ketbi". | `store.tsx`, `Verify.tsx` | Save the name of the person who confirms. |

### 8.2 Minor: they do not stop the demo

| # | Problem | Where |
| --- | --- | --- |
| 8 | The browser storage write has no try/catch. In private mode, or when storage is full, it throws. There is no error screen, so the page can go blank. | `store.tsx` |
| 9 | The 5 minute timer on the model load is never cleared, and stopping the model does not reject a running transcript. The button can stay on "Loading model…". | `whisper.ts` |
| 10 | The audio decoder asks for 16 kHz when it starts. Some browsers refuse this. If decoding fails, the audio context is not closed. | `whisper.ts`, `decodeTo16kMono` |
| 11 | On dictation stop, the code sets state inside a state updater. React can run this twice. | `Path.tsx` |
| 12 | You cannot mark a shift as done. "Apply" only makes it "applied", so a new proof is possible only for the two shifts in the sample data. | `store.tsx`, `Shifts.tsx` |
| 13 | `withdraw` exists in the reducer, and no screen calls it. Dead code. | `store.tsx` |
| 14 | Every passport shows the same number, `SHA-2F9K-04`. | `Passport.tsx` |
| 15 | "Reset demo data" has no question, so one click clears the demo. | `Layout.tsx` |
| 16 | The voice picker reads the voice list before the browser fills it. Some browsers then use the default voice. | `speech.ts` |
| 17 | Two open tabs overwrite each other, because the state is saved whole on every change. | `store.tsx` |
| 18 | A stored state without `applications` passes the check, then crashes on `state.applications.map`. | `store.tsx`, `load()` |
| 19 | There is no service worker, so the app does not open offline, although the proposal says offline first. | build |

### 8.3 Not a bug, but a gap the demo shows

- The language switch changes the direction only. The labels stay in English. See section 5.
- The passport has no real PDF. It uses the browser print dialog.
- The app has no tests. These bugs are from a code read.

## 9. How to run it

The demo opens from `app/` with no build step.

To change the source:

```
cd demo-app
npm install
npm run dev
```

To rebuild the demo:

```
cd demo-app
npm run build
```

Then copy `demo-app/dist` to `app/`. GitHub Pages serves the repo root, so `app/` is the live demo.
