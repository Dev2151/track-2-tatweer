// The one place that talks to the API. Set VITE_API_BASE to use a server on
// another address; with no value it uses /api on the same address, which the
// Vite dev server sends to the local API.

const configured = import.meta.env.VITE_API_BASE?.trim();

// A per-browser session id, so each visitor gets their own demo data.
function sessionId(): string {
  const key = "shawarma.session.v1";
  let id = "";
  try {
    id = localStorage.getItem(key) || "";
  } catch {
    id = "";
  }
  if (!id) {
    id = `s-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    try {
      localStorage.setItem(key, id);
    } catch {
      // Storage blocked; use the in-memory id for this page load only.
    }
  }
  return id;
}
const SESSION_ID = sessionId();

export const apiBase = configured && configured.length > 0
  ? configured.replace(/\/+$/, "")
  : "/api";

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
  let response: Response;
  try {
    response = await fetch(`${apiBase}${path}`, {
      method,
      headers: {
        "X-Session": SESSION_ID,
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, `Cannot reach the API at ${apiBase}.`);
  }

  const text = await response.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    const detail =
      data && typeof data === "object" && typeof (data as { error?: unknown }).error === "string"
        ? (data as { error: string }).error
        : `The API answered ${response.status}.`;
    throw new ApiError(response.status, detail);
  }

  return data as T;
}

export const api = {
  get: <T>(path: string) => request<T>("GET", path),
  post: <T>(path: string, body?: unknown) => request<T>("POST", path, body),
};
