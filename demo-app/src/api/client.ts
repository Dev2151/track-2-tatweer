// The one place the screens get their data. The app is one static site: the
// rules run in this browser (src/local), so nothing goes over the network.

import { handle } from "../local/api.ts";
import { HttpError } from "../local/errors.ts";

// Shown in the footer of the app.
export const apiBase = "local demo data, no server";

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

// A short text for a screen or a toast.
export function messageOf(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error) return error.message;
  return "Something went wrong. Try again.";
}

async function request<T>(method: "GET" | "POST", path: string, body?: unknown): Promise<T> {
  try {
    const data = await handle(method, path, (body ?? {}) as Record<string, unknown>);
    return data as T;
  } catch (error) {
    if (error instanceof HttpError) throw new ApiError(error.status, error.message);
    throw new ApiError(0, error instanceof Error ? error.message : "Something went wrong.");
  }
}

export const api = {
  get: <T>(path: string) => request<T>("GET", path),
  post: <T>(path: string, body?: unknown) => request<T>("POST", path, body),
};
