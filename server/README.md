# Shawarma API

The back end. It holds the state, the rules and the sample data. The front end
in `../demo-app` uses it over HTTP. Any other front end can replace that one and
use the same paths.

The server has no dependencies. Node runs the TypeScript files directly, so it
needs Node 22.18 or newer.

## Run it

```bash
cd server
npm start        # http://127.0.0.1:8787/api
npm run dev      # the same, and it restarts on a file change
npm test         # the domain rules and the API
```

## Settings

| Variable | Default | What it does |
| --- | --- | --- |
| `PORT` | `8787` | The port. |
| `HOST` | `127.0.0.1` | The address. Use `0.0.0.0` on a server that others reach. |
| `DATA_FILE` | `server/data/state.json` | Where the demo state is saved. |
| `CORS_ORIGIN` | `*` | The front-end address that may call the API. |
| `CACTUS_PYTHON` | `python` | The Python command that runs the statement model. |
| `CACTUS_PATH` | empty | The folder of the Cactus package, when it is not installed. |
| `CACTUS_DISABLED` | empty | Set to `1` to skip the statement model and use the words as said. |
| `CACTUS_TIMEOUT_MS` | `60000` | How long one model call may take. |

The state file holds sample data only. It is not in git.

## Put it online

The front end on GitHub Pages needs the API on a public address that uses HTTPS.
`render.yaml` at the top of the repository makes that one step on Render's free
plan.

1. Make an account at render.com. Connect your GitHub account.
2. Choose **New > Blueprint**, pick `Dev2151/track-2-tatweer`, then apply.
3. Wait for the service to go live. Copy its address, for example
   `https://shawarma-api.onrender.com`.
4. In GitHub, open the repository and go to **Settings > Secrets and variables >
   Actions > Variables**. Add `API_BASE` with that address plus `/api`, for
   example `https://shawarma-api.onrender.com/api`.
5. Run the **Rebuild demo site** workflow. The Pages site now reads the API.

The free plan sleeps after 15 minutes with no request. The first request after
that takes about 30 seconds, so open the demo once before the judges look.

The blueprint sets `HOST=0.0.0.0`, because a host must listen on all addresses,
and `CACTUS_DISABLED=1`, because the host has no Python for the statement model.
`server/Dockerfile` is there for a host that builds a container.

## Endpoints

All replies are JSON. An error reply has the status `400`, `404` or `409` and the
body `{ "error": "what is wrong" }`.

| Method | Path | Body | Reply |
| --- | --- | --- | --- |
| GET | `/api/health` | | `{ ok, time }` |
| GET | `/api/bootstrap` | | Everything one screen needs, see below |
| GET | `/api/shifts` | | `Shift[]` |
| GET | `/api/supervisors` | | `Supervisor[]` |
| GET | `/api/inbox` | | `Proof[]` for the acting supervisor |
| GET | `/api/passport` | | `Passport` of the demo worker |
| POST | `/api/applications` | `{ shiftId }` | `Application` |
| POST | `/api/acting-supervisor` | `{ name }` | `{ actingSupervisor }` |
| POST | `/api/extract` | `{ shiftId, transcript }` | `ExtractedProof` and `record` |
| POST | `/api/proofs` | `{ shiftId, skill, statement, level }` | `{ proof, extracted }` |
| POST | `/api/proofs/:id/confirm` | `{ by, level?, witnessNote? }` | `{ proof }` |
| POST | `/api/proofs/:id/decline` | | `{ proof }` |
| POST | `/api/shares` | | `{ token }` |
| GET | `/api/shares/:token` | | `Passport`, read only |
| POST | `/api/reset` | | `Bootstrap` |

`GET /api/bootstrap` returns `worker`, `shifts`, `supervisors`,
`actingSupervisor`, `applications`, `appliedIds`, `completedShifts`, `myProofs`,
`verified`, `pending`, `inbox`, `history`, `counts`, `passport` and
`passportNumber`. One call is enough for the worker screens.

## The statement model

`POST /api/extract` gives the spoken words to the statement model first. The
model is the fork of Cactus Compute's Needle in `Dev2151/track2tatweer`. This
process runs it with `python -m cactus statement <words>` and reads its JSON.

```json
{"said": "i set up twelve table before the gate open",
 "text": "I set up twelve table before the gate open.",
 "words": 8,
 "fixes": [],
 "changed": false,
 "verified": true}
```

`said` is what was heard. `text` is the record, with the capital letters and the
full stop. `verified` is true only when the record keeps every word. The model
is optional: when Python, the package or the weights are not there, `record` is
`null` and the words stay as they were said. The app keeps working either way.

## The rules on this side

- A statement needs at least 10 words. About 20 is the target.
- The skill must be one of the skills of that shift.
- The level is `Assisted`, `Worked alone` or `Led others`.
- A proof request goes to the supervisor who ran that shift.
- A supervisor cannot confirm the worker's own name.
- A request can be answered once. A second answer is refused.
- Only confirmed skills go on the passport. A shared link is read only.

## For another front end

1. Call `GET /api/bootstrap` when a screen opens.
2. Call the action paths, then read `/api/bootstrap` again.
3. Use `GET /api/passport`, `POST /api/shares` and `GET /api/shares/:token` for
   the passport and the shared link.

The types are in `src/domain/types.ts`, `src/domain/passport.ts` and
`src/service.ts`. The front end keeps its own copy in
`../demo-app/src/api/types.ts`.
