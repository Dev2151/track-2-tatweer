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
- One worker: Mariam Al Hosani, 19, Madinat Zayed.
- One named supervisor for each shift, six in all, for example Ali Al Marri, events lead, and Fatima Al Ketbi, stage manager.
- Pay rates of 30 AED an hour, as a sample.

Assumptions:

- A supervisor will answer in 72 hours. This is a target, not a measured value.
- A rule can turn speech into a skill. It works on the sample vocabulary only.
- Employers will trust a witness-confirmed record. This is the question the pilot must answer.

## 4. What we tested

| Test | Result |
| --- | --- |
| Build | `tsc -b && vite build` passes, no error |
| Extraction rule | 6 of 6 fixed transcripts give the expected skill and the expected level (`npm test`) |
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
- No tests for the screens or the full flow. The tests cover the extraction rule only.

## 6. Progress so far

| Date | Step | Commit |
| --- | --- | --- |
| December | Proposal, site from parts, demo app with the five screens | first commits |
| December | Language switch, voice to JSON, read aloud | `ed47ba1` |
| December | Local Whisper speech-to-text option | `6bd8518` |
| December | Whisper progress bar and browser-API fallback | `238c259` |
| December | Extraction tests, bug fixes, rebuild workflow | this PR |

The live demo is `https://dev2151.github.io/track-2-tatweer/`.

## 7. Next four steps

1. Translate the screen text to Arabic, not only the direction.
2. Add a server and a login, so a proof moves from one phone to another.
3. Send a notice to the supervisor when a request arrives.
4. Test with five real workers and two real supervisors in Al Dhafra, and write down what they say.

## 8. How to run it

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

To run the tests:

```
cd demo-app
npm test
```

Then copy `demo-app/dist` to `app/`. GitHub Pages serves the repo root, so `app/` is the live demo.

The `Rebuild demo site` workflow does that copy for you after a change to `demo-app/`: it installs, runs the tests, builds and commits `app/`.
