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

To test the extraction rule:

```bash
npm test
```

## Notes

- The app uses React, TypeScript and Vite. It needs no database or server.
- All people, shifts and confirmations are sample data. Changes stay in the
  browser's local storage. Use "Reset demo data" in the footer to start again.
- The voice button uses the browser's speech recognition. Type the statement if
  the browser does not support it.

## Team and licence

- Dev2151, github.com/Dev2151
- ehenyi-cpu, github.com/ehenyi-cpu

Apache 2.0. Copyright 2026 Dev2151, contributors Dev2151 and ehenyi-cpu.
