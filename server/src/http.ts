// The HTTP layer: paths, JSON in, JSON out, CORS. All the rules are in
// service.ts, so this file only translates.

import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { HttpError } from "./errors.ts";
import * as service from "./service.ts";
import { withSession } from "./store.ts";
import type { Store } from "./store.ts";

const MAX_BODY = 100 * 1024;

interface Context {
  store: Store;
  body: Record<string, unknown>;
}

function setCors(res: ServerResponse, origin: string) {
  res.setHeader("Access-Control-Allow-Origin", origin);
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, X-Session");
  res.setHeader("Access-Control-Max-Age", "600");
}

function sendJson(res: ServerResponse, status: number, payload: unknown) {
  const text = JSON.stringify(payload);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Content-Length": Buffer.byteLength(text),
  });
  res.end(text);
}

async function readJson(req: IncomingMessage): Promise<Record<string, unknown>> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    size += (chunk as Buffer).length;
    if (size > MAX_BODY) throw new HttpError(413, "The request body is too large");
    chunks.push(chunk as Buffer);
  }
  if (chunks.length === 0) return {};
  try {
    const parsed = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new Error("not an object");
    }
    return parsed as Record<string, unknown>;
  } catch {
    throw new HttpError(400, "The body must be a JSON object");
  }
}

function route(ctx: Context, method: string, parts: string[]): unknown {
  const [a, b, c] = parts;

  if (method === "GET") {
    if (a === "health") return { ok: true, time: new Date().toISOString() };
    if (a === "bootstrap") return service.bootstrap(ctx.store.getState());
    if (a === "shifts") return service.listShifts();
    if (a === "supervisors") return service.listSupervisors();
    if (a === "inbox") return service.listInbox(ctx.store.getState());
    if (a === "passport") return service.passportOf(ctx.store.getState());
    if (a === "shares" && b) return service.sharedPassport(ctx.store, b);
  }

  if (method === "POST") {
    if (a === "applications") return service.applyToShift(ctx.store, ctx.body.shiftId);
    if (a === "worked") return service.markShiftWorked(ctx.store, ctx.body.shiftId);
    if (a === "acting-supervisor") {
      return { actingSupervisor: service.setActingSupervisor(ctx.store, ctx.body.name) };
    }
    if (a === "extract") {
      return service.extract(ctx.store, ctx.body.shiftId, ctx.body.transcript);
    }
    if (a === "proofs" && !b) return service.submitProof(ctx.store, ctx.body);
    if (a === "proofs" && b && c === "confirm") {
      return { proof: service.confirmProof(ctx.store, b, ctx.body) };
    }
    if (a === "proofs" && b && c === "decline") {
      return { proof: service.declineProof(ctx.store, b) };
    }
    if (a === "shares") return { token: service.createShare(ctx.store) };
    if (a === "reset") return service.reset(ctx.store);
  }

  throw new HttpError(404, `Unknown endpoint: ${method} /api/${parts.join("/")}`);
}

export function createHandler(store: Store, options: { corsOrigin?: string } = {}) {
  const origin = options.corsOrigin ?? "*";

  return async function handler(req: IncomingMessage, res: ServerResponse) {
    setCors(res, origin);
    if ((req.method ?? "").toUpperCase() === "OPTIONS") {
      res.writeHead(204);
      res.end();
      return;
    }
    try {
      const url = new URL(req.url ?? "/", "http://localhost");
      const parts = url.pathname
        .split("/")
        .filter(Boolean)
        .map((p) => decodeURIComponent(p));
      if (parts[0] !== "api") throw new HttpError(404, "The API starts at /api");
      const method = (req.method ?? "GET").toUpperCase();
      const body = method === "GET" ? {} : await readJson(req);
      const sessionId =
        req.headers["x-session"]?.toString().trim() ||
        url.searchParams.get("session")?.trim() ||
        "shared";
      const out = await withSession(sessionId, () =>
        route({ store, body }, method, parts.slice(1)),
      );
      sendJson(res, 200, out);
    } catch (error) {
      const status = error instanceof HttpError ? error.status : 500;
      const message =
        error instanceof Error ? error.message : "Something went wrong on the server";
      sendJson(res, status, { error: message });
    }
  };
}

export function createApiServer(store: Store, options: { corsOrigin?: string } = {}) {
  return createServer(createHandler(store, options));
}
