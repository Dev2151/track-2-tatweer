# Shawarma: what we are doing, and where we are

December 2026. Track 2. Team: Dev2151 and ehenyi-cpu.

The proposal is in `Shawarma.md`. The demo app is in `app/` and its source is in `demo-app/`.

## 1. What we are doing

A hiring app for seasonal youth work in Al Dhafra, for ages 15 to 21.

A worker takes a short event shift. After the shift, the worker speaks about what they did. A rule turns the words into a skill, a level and a short statement. The supervisor who ran the shift confirms or declines it. A confirmed skill goes on a shareable passport.

The app does not rate the worker. A named witness does.

## 2. What works now

The demo has two parts: a Node API in `server/` and a React front end in `demo-app/`. The front end calls the API over HTTP. All data is sample data, and the server saves it.

| Screen | What works now |
| --- | --- |
| Home | The problem, the promise, a sample confirmed proof card |
| Shifts | Six sample shifts. Search by role, event, skill or supervisor. Filter by area and type. Apply to a shift. |
| Path | Pick a completed shift, speak the proof, or type it. A rule fills the skill and the level from the words. The extracted result is shown before the worker sends it. The screen says when the rule found no skill word. |
| Verify | Supervisor view. A request shows the statement, the shift and the skill. The supervisor sets the level, adds a note, then confirms or declines. A demo switch picks which named supervisor is signed in. |
| Passport | The confirmed skills only. Copy link, read aloud, save as PDF. Copy link asks the API for a token, so the link opens read-only on another phone. |

Other parts that work:

- Language switch, English and Arabic. It sets the page language and the text direction, and saves the choice.
- Voice input with the browser speech API. Arabic uses `ar-SA`, English uses `en-US`.
- Local speech-to-text with Whisper-tiny in the browser. It downloads once, shows a progress bar, and falls back to the browser API when it fails.
- The rule reads Arabic words as well as English words for the sample skills.
- The server saves the state in `server/data/state.json`.
- The back end and the front end are separate projects, so the screens can be replaced without a new back end. See section 10.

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

| Test | Result | Who ran it |
| --- | --- | --- |
| Build | `tsc -b && vite build` passes, no error | machine |
| Rules, state and API | `npm test` in `server/` passes, 40 tests: the extraction rule, the local date, the selectors, the state machine, the passport, the statement bridge and every API path | machine (Buffy) |
| The statement model | `cactus statement` in the fork returned a JSON record for a spoken sentence, and `/api/extract` returned the same record in the reply | machine (Buffy) |
| The API alone | `curl` on `/api/health`, `/api/bootstrap` and `/api/shares/:token` gives the expected JSON | machine (Buffy) |
| The screens with the API | Switched the acting supervisor, confirmed a request, sent a proof, made a share link and opened it read-only. No console error. | machine (Buffy) |
| Whisper in the browser | The model loads, audio is decoded and transcribed, no console error | ehenyi-cpu |
| Real English speech | Whisper-tiny transcribed "How old is the Brooklyn Bridge?" exactly | ehenyi-cpu |
| Real Arabic speech, Jordanian dialect | Whisper-tiny and Whisper-base both give a weak result. The browser API stays the default for Arabic. | ehenyi-cpu |
| Language switch | Sets `lang` and `dir`, and saves the choice | ehenyi-cpu |
| Signed-in flow | Apply, speak, confirm and passport all run on sample data | ehenyi-cpu |
| Passport link | The link encodes and decodes the confirmed skills in a test. Not yet opened on a real second phone. | machine |
| Worker and supervisor use | Not done. No worker and no supervisor has used the app. | nobody |

## 5. What is not built

- No server, no accounts, no database. A real pilot needs one, because two phones must see the same proof.
- No login. The verify screen has a demo switch for the acting supervisor, so anyone can pick a supervisor and confirm.
- No SMS or push notice when a request arrives.
- No Arabic UI text yet. The switch changes direction and the speech language, but the labels stay in English.
- The passport link is a snapshot. A confirmation made after the link is copied does not appear in that link.
- No PDF file. Save as PDF uses the browser print dialog.
- No tests for the screens or the full flow. The tests cover the logic only.

## 6. Progress so far

| Date | Step | Commit |
| --- | --- | --- |
| December | Proposal, site from parts, demo app with the five screens | first commits |
| December | Language switch, voice to JSON, read aloud | `ed47ba1` |
| December | Local Whisper speech-to-text option | `6bd8518` |
| December | Whisper progress bar and browser-API fallback | `238c259` |
| December | Extraction tests, bug fixes, rebuild workflow | this PR |
| December | Bug fixes, Arabic rule, shareable link, front end split from the logic | this PR |

The live demo is `https://dev2151.github.io/track-2-tatweer/`.

## 7. Next four steps

1. Translate the screen text to Arabic, not only the direction.
2. Add a server and a login, so a proof moves from one phone to another and the supervisor switch is not needed.
3. Send a notice to the supervisor when a request arrives.
4. Test with five real workers and two real supervisors in Al Dhafra, and write down what they say.

## 8. Bugs and issues found

Found by reading the source and by running the build and the tests. No worker and no supervisor has used the app yet.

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
| 23 | The level guess uses keyword lists. Unusual wording gives no level, and the screen then keeps the level the worker picked. | `server/src/domain/extract.ts` |
| 24 | An old passport link (`#/passport?d=...`) no longer opens. A link must be made again from the passport screen. | `demo-app/src/ui/pages/Passport.tsx` |
| 25 | Whisper-tiny is weak on Arabic speech. The browser API stays the default for Arabic. | `demo-app/src/adapters/whisper.ts` |

## 9. How to run it

The demo has two processes. Start the API first, because the front end reads from it.

**1. The API**

```
cd server
npm start        # http://127.0.0.1:8787/api
```

The server needs Node 22.18 or newer. It has no dependencies, so there is no install step.

**2. The front end**

```
cd demo-app
npm install
npm run dev      # http://127.0.0.1:3001
```

The dev server sends `/api` to port 8787. Set `VITE_API_BASE` to use another address.

**Tests**

```
cd server
npm test         # 40 tests: the rules, the state, the passport and the API
```

**The statement model (optional)**

The extraction can keep the spoken words one to one and add the capital letters
and the full stop. That model is the fork of Cactus Compute's Needle in
`Dev2151/track2tatweer`; it is not in this repository. To use it, install the
fork, then start the API with these two variables:

```
CACTUS_PYTHON=python CACTUS_PATH=/path/to/track2tatweer npm start
```

Without them, or with `CACTUS_DISABLED=1`, the words stay as they were said and
the app works the same. One model call takes about 10 seconds on a laptop, so
the voice step waits for it.

**The live demo**

`app/` is the built front end for GitHub Pages. Pages serves files only, so the
site needs the API on a public address.

1. On render.com, choose **New > Blueprint** and pick this repository. The
   `render.yaml` file sets the service up: Node 24, `HOST=0.0.0.0`, the free plan.
2. Copy the service address, for example `https://shawarma-api.onrender.com`.
3. Set the repository variable `API_BASE` to that address plus `/api`.
4. Run the **Rebuild demo site** workflow.

With no `API_BASE` value, the site shows the "API is not connected" screen. The
free plan sleeps after 15 minutes with no request, so open the demo once before
the judges look. `server/README.md` has the same steps.

The `Rebuild demo site` workflow runs the API tests, builds the front end and
commits `app/` after a change to `demo-app/` or `server/`.

## 10. How to change the front end

The back end and the front end are separate projects. They talk over HTTP only.

| Folder | What is in it |
| --- | --- |
| `server/src/` | The API: the types, the sample data, the date, the extraction rule, the state machine, the selectors, the passport, the store and the HTTP paths. No React and no browser code. |
| `server/tests/` | The tests of the rules and of the API. |
| `demo-app/src/api/` | The only link to the back end: the client, one function for each path, and the types of the JSON. |
| `demo-app/src/ui/` | The React screens, the routing and the layout. |
| `demo-app/src/adapters/` | Browser services: speech output and local Whisper speech-to-text. |
| `demo-app/src/main.tsx` | The only file that mounts a front end. |

To use another front end, keep `server/` and replace `demo-app/`. The new front
end needs no app rule of its own:

1. Call `GET /api/bootstrap` when the app opens. One reply has the worker, the
   shifts, the supervisors, the worker's proofs, the inbox of the acting
   supervisor and the passport.
2. Call `POST /api/proofs`, `POST /api/proofs/:id/confirm`,
   `POST /api/proofs/:id/decline`, `POST /api/applications`,
   `POST /api/acting-supervisor` and `POST /api/extract`, then read the state
   again.
3. Use `GET /api/passport`, `POST /api/shares` and `GET /api/shares/:token` for
   the passport and the shared link.

`server/README.md` lists every path, body and reply. A web page, a phone app or
another framework can all use the same API.
