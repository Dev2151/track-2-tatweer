// Ask the local statement model for a JSON record of spoken words.
//
// The model is the fork of Cactus Compute's Needle in `track2tatweer`. This
// process calls it with the Python command line, so the API keeps no model
// code of its own.
//
// The model is optional. When Python, the package or the weights are not
// there, this returns null and the caller keeps the words as they are.

import { execFile } from "node:child_process";

export interface StatementFix {
  said: string;
  write: string;
}

// The reply of `cactus statement`. One record of the words that were said.
export interface StatementRecord {
  said: string;
  text: string;
  words: number;
  fixes: StatementFix[];
  changed: boolean;
  verified: boolean;
  reason?: string;
}

// Runs the command and gives its standard output. A test can replace it.
export type Runner = (
  command: string,
  args: string[],
  env: NodeJS.ProcessEnv,
  timeoutMs: number,
) => Promise<string>;

export interface StatementOptions {
  python?: string;
  // The folder of the Cactus package, set as PYTHONPATH when it is not installed.
  packagePath?: string | null;
  timeoutMs?: number;
  run?: Runner;
}

const nodeRunner: Runner = (command, args, env, timeoutMs) =>
  new Promise((resolve, reject) => {
    execFile(
      command,
      args,
      { env, timeout: timeoutMs, maxBuffer: 1024 * 1024, windowsHide: true },
      (error, stdout) => {
        if (error) reject(error);
        else resolve(stdout);
      },
    );
  });

// Keep only a record that has the shape of the model's reply.
export function parseRecord(output: string): StatementRecord | null {
  let data: unknown;
  try {
    data = JSON.parse(output);
  } catch {
    return null;
  }
  if (!data || typeof data !== "object") return null;
  const raw = data as Record<string, unknown>;
  if (typeof raw.text !== "string" || !raw.text.trim()) return null;
  if (typeof raw.said !== "string") return null;
  if (typeof raw.words !== "number" || !Number.isFinite(raw.words)) return null;
  const fixes: StatementFix[] = Array.isArray(raw.fixes)
    ? raw.fixes.filter(
        (fix): fix is StatementFix =>
          Boolean(fix) &&
          typeof (fix as StatementFix).said === "string" &&
          typeof (fix as StatementFix).write === "string",
      )
    : [];
  const record: StatementRecord = {
    said: raw.said,
    text: raw.text,
    words: raw.words,
    fixes,
    changed: raw.changed === true,
    verified: raw.verified === true,
  };
  if (typeof raw.reason === "string") record.reason = raw.reason;
  return record;
}

export function statementCommand(): string {
  return process.env.CACTUS_PYTHON?.trim() || "python";
}

export async function statementOf(
  text: string,
  options: StatementOptions = {},
): Promise<StatementRecord | null> {
  if (process.env.CACTUS_DISABLED === "1") return null;
  const said = text.trim();
  if (!said) return null;

  const python = options.python ?? statementCommand();
  const timeoutMs = options.timeoutMs ?? Number(process.env.CACTUS_TIMEOUT_MS ?? 60_000);
  const run = options.run ?? nodeRunner;
  const packagePath = options.packagePath ?? process.env.CACTUS_PATH ?? null;

  const env: NodeJS.ProcessEnv = { ...process.env, CACTUS_TELEMETRY: "0" };
  if (packagePath) {
    const sep = process.platform === "win32" ? ";" : ":";
    env.PYTHONPATH = env.PYTHONPATH
      ? `${packagePath}${sep}${env.PYTHONPATH}`
      : packagePath;
  }

  try {
    const output = await run(python, ["-m", "cactus", "statement", said], env, timeoutMs);
    return parseRecord(output);
  } catch {
    // No Python, no package, no weights, or a timeout: the words stay as said.
    return null;
  }
}
