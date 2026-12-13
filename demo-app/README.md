# Shawarma (Sha)

A demo web app for seasonal youth work in Al Dhafra, UAE. It turns short event
shifts into witness-confirmed proof of skill: speak it, a supervisor confirms it,
an employer reads the passport.

## Pages

- `/` home and problem
- `/shifts` open shifts, filters and applications
- `/path` send a proof for a completed shift
- `/verify` supervisor inbox to confirm or decline a skill
- `/passport` shareable, printable passport

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:5173.

To build:

```bash
npm run build
npm run preview
```

To test the rules, the state machine and the share link:

```bash
npm test
```

`npm test` uses the Node test runner and runs the TypeScript files directly, so
it needs Node 22.18 or newer.

## Change the front end

The app logic and the screens are separate. You can replace the screens and keep
the logic.

| Folder | What is in it |
| --- | --- |
| `src/core/` | Types, sample data, date, the extraction rule, the state machine, the selectors, storage and the share link. No React, no screen code. |
| `src/adapters/` | Browser services: speech output, and local Whisper speech-to-text. |
| `src/ui/` | The React screens, the routing and the layout. |
| `src/main.tsx` | The only file that mounts a front end. |

To build a new front end:

1. Keep `src/core`.
2. Call `createApp()` from `src/core/app.ts`. It gives you `getState()`,
   `subscribe(fn)`, `apply()`, `submitProof()`, `confirmProof()`,
   `declineProof()`, `setActingSupervisor()` and `reset()`.
3. Read the views with `src/core/selectors.ts`: the worker's confirmed skills,
   their pending requests, the inbox of the acting supervisor, and the passport
   number.
4. Build the passport link with `encodeShare()`, `decodeShare()` and
   `shareUrl()` from `src/core/share.ts`.
5. Point `src/main.tsx` at your screens.
6. Run `npm test` and `npm run build`.

The React front end reads the store through one hook, `src/ui/useApp.tsx`. A
front end in another framework calls the same store methods.

## Notes

- The app uses React, TypeScript and Vite. It needs no database or server.
- All people, shifts and confirmations are sample data. Changes stay in the
  browser's local storage. Use "Reset demo data" in the footer to start again.
- The voice button uses the browser's speech recognition. Type the statement if
  the browser does not support it.
- The verify screen has a demo switch for the acting supervisor, because the app
  has no login yet.
- "Copy link" builds a read-only passport link that carries the confirmed skills
  in the address, so it opens on another phone with no server.
