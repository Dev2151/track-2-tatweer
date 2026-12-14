<div align="center">

# 🌯 RUN SHAWARMA ON YOUR COMPUTER

<sub>You need Python 3, or Node.js 18 or newer. Nothing else.</sub>

</div>

> [!NOTE]
> The app is one static site. It has no server, no database and no API address.

## 🪟 Windows

1. Double-click `run.bat`.
2. Open http://127.0.0.1:8000/ in your browser. It opens the app in `app/`.

## 🍎🐧 macOS or Linux

1. Open a terminal in this folder.
2. Run `./run.sh` (or `bash run.sh`).
3. Open http://127.0.0.1:8000/ in your browser.

> [!IMPORTANT]
> The app needs a small server. A double click on `index.html` is not enough,
> because the browser blocks the script files.

## If Python is not installed

Install Node.js, then run this in the folder and open the address it prints:

```
npx --yes serve .
```

## The four screens

| Screen | What to do |
|---|---|
| Shifts | Pick a shift and press APPLY, then MARK AS WORKED. |
| My path | Pick that shift, type what you did (10 words or more), then SEND TO SUPERVISOR. |
| Verify | Press CONFIRM SKILL. |
| Passport | The confirmed skill is there. COPY LINK makes a read-only link that carries the passport. |

> [!TIP]
> The demo data lives in the page. A reload starts again from the sample data.

## Run the source and the tests

```
cd demo-app
npm install
npm run dev      # http://127.0.0.1:3001
npm test         # 20 tests of the rules
npm run build    # writes demo-app/dist
```

`app/` is the built site. To make `app/` again from `demo-app/`:

```
cd demo-app
npm ci
npm run build
rm -rf ../app/assets ../app/index.html
cp -r dist/. ../app/
```

---

<div align="center">

<sub>**Shawarma (Sha)** · Track 2 · December 2026 · Apache 2.0<br>Dev2151 &amp; ehenyi-cpu</sub>

</div>
