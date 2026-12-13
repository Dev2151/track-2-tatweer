# Shawarma front end

The screens of the Shawarma demo. They hold no app rules: they call the API in
`../server` and show the reply.

## Run it

Start the API first, then the front end:

```bash
# terminal 1
cd server
npm start

# terminal 2
cd demo-app
npm install
npm run dev
```

Open http://127.0.0.1:3001. The dev server sends `/api` to
`http://127.0.0.1:8787`, where the API listens.

If the API is on another address, set `VITE_API_BASE`:

```bash
VITE_API_BASE=https://api.example.com/api npm run dev
```

To make a static build:

```bash
npm run build
npm run preview
```

The build calls `/api` unless you set `VITE_API_BASE`. A static host has no API,
so the app shows the "API is not connected" screen until you set that value.

## Change the front end

Every rule lives on the server. A new front end needs no rule of its own.

| Folder | What is in it |
| --- | --- |
| `src/api/` | The API client, the endpoint functions and the types of the JSON. This is the only link to the back end. |
| `src/ui/` | The React screens, the routing and the layout. |
| `src/adapters/` | Browser services: speech output, and local Whisper speech-to-text. |
| `src/main.tsx` | The only file that mounts a front end. |

To build a new front end:

1. Call `GET /api/bootstrap` when the app opens. It returns the worker, the
   shifts, the supervisors, the worker's proofs, the inbox of the acting
   supervisor and the passport, in one reply.
2. Call the action paths, then read `/api/bootstrap` again:
   `POST /api/proofs`, `POST /api/proofs/:id/confirm`,
   `POST /api/proofs/:id/decline`, `POST /api/applications`,
   `POST /api/acting-supervisor`, `POST /api/extract`.
3. Read `GET /api/passport`. Make a share link with `POST /api/shares`, and open
   it with `GET /api/shares/:token`.

The full list of paths, bodies and replies is in `../server/README.md`. The
React binding in this folder is `src/ui/useApp.tsx`; copy its shape for another
framework.

## Notes

- All people, shifts and confirmations are sample data. The state is saved by
  the server, not in the browser.
- The voice button uses the browser's speech recognition. Type the statement if
  the browser does not support it.
- The verify screen has a demo switch for the acting supervisor, because the app
  has no login yet.
- A shared passport link is read only. The API keeps the token.
