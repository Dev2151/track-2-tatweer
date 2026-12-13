# Shawarma (Sha)

A hiring app for seasonal youth work in Al Dhafra, UAE. It turns short event shifts into witness-confirmed proof of skill.

**Read the full proposal: [Shawarma.md](Shawarma.md)**

- The problem: event work creates real skills, but the record disappears when the event ends.
- The idea: speak, verify, share.
- The test: will supervisors confirm, and will employers trust the result?

## The demo app

The demo has a Node API in `server/` and a React front end in `demo-app/`. The front end talks to the API over HTTP, so the screens can be replaced without a new back end. `app/` is the built front end for GitHub Pages; it needs the API address in the repository variable `API_BASE`. All data is sample data.

Run the API with `npm start` in `server/`, then the front end with `npm run dev` in `demo-app/`.

To put the API online, apply `render.yaml` on Render's free plan, then set the repository variable `API_BASE` to the service address plus `/api`. `server/README.md` has the steps.

## Team

- Dev2151, github.com/Dev2151
- ehenyi-cpu, github.com/ehenyi-cpu

## Licence

Apache 2.0. Copyright 2026 Dev2151, contributors Dev2151 and ehenyi-cpu. See [LICENSE](LICENSE).
