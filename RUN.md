# Run the Shawarma app on your computer

No install is needed. You need Python 3, or Node.js. The app is one static site, and it needs no server of its own.

1. Windows: double-click `run.bat`.
   Mac or Linux: run `sh run.sh`.
2. Your browser opens http://127.0.0.1:8000/. The page sends you to the app.

All data is sample data. It starts fresh when the page loads. A share link carries the passport in the link, so it works on any device.

Stop the server with Ctrl+C.

## What is in the folder

- `app/` — the built app. This is what GitHub Pages serves.
- `demo-app/` — the React source, with the rules in `demo-app/src/local/`.
- `assets/` — the images for this README.
- `docs/` — the data-flow drawing.

## Change the app

    cd demo-app
    npm ci
    npm run dev      # live dev site at http://127.0.0.1:5173/
    npm test         # 20 rule tests
    npm run build    # writes demo-app/dist/, copy it to app/

## Do it by hand

    python -m http.server 8000
