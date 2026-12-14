<div align="center">

# 🌯 SHAWARMA FRONT END

<sub>React + Vite + TypeScript · rules in the browser · no server</sub>

</div>

> The screens of the Shawarma demo, and the rules they use. The app is one static
> site: the rules run in this browser, in `src/local/`, so there is no server and
> no API address.

## ▶ Run it

```bash
cd demo-app
npm install
npm run dev      # http://127.0.0.1:3001
```

Open http://127.0.0.1:3001.

Tests:

```bash
npm test         # 20 tests of the rules
```

## 📦 Build

```bash
npm run build
npm run preview
```

> [!TIP]
> The build is a set of static files. Push to `main` and the Rebuild demo site
> workflow copies the build into `app/`, which GitHub Pages serves.

## 🧩 Change the screens

| Folder | What is in it |
| --- | --- |
| `src/ui/` | The React screens, the routing and the layout. |
| `src/api/` | One function for each path, and the types of the data. |
| `src/local/` | The rules: sample data, date, extraction, state machine, selectors, passport, store and the paths. |
| `src/adapters/` | Speech output and local Whisper speech-to-text. |
