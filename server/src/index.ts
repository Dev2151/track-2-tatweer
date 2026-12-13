// The API process. Run it with `npm start` in this folder.
//
//   PORT=8787          the port (default 8787)
//   HOST=0.0.0.0       the address (default 127.0.0.1, so only this computer)
//   DATA_FILE=...      where the demo state is saved
//   CORS_ORIGIN=...    the front-end address, or * for any (default *)

import { fileURLToPath } from "node:url";
import { createApiServer } from "./http.ts";
import { createStore } from "./store.ts";

const port = Number(process.env.PORT ?? 8787);
const host = process.env.HOST ?? "127.0.0.1";
const dataFile =
  process.env.DATA_FILE ?? fileURLToPath(new URL("../data/state.json", import.meta.url));

const store = createStore({ file: dataFile });
const server = createApiServer(store, { corsOrigin: process.env.CORS_ORIGIN });

server.listen(port, host, () => {
  console.log(`Shawarma API on http://${host}:${port}/api`);
  console.log(`Demo state file: ${dataFile}`);
});

function shutdown() {
  server.close(() => process.exit(0));
  // Do not wait forever for a slow client.
  setTimeout(() => process.exit(0), 3000).unref();
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
