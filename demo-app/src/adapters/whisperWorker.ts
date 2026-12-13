// Runs in a worker so the page stays usable while the model loads and runs.
import { pipeline, env } from "@xenova/transformers";

// Keep the model in the browser cache (IndexedDB) after the first download.
env.allowLocalModels = false;
env.useBrowserCache = true;

let transcriber: any = null;
let loadedModel: string | null = null;

async function load(model: string) {
  if (transcriber && loadedModel === model) return;
  transcriber = await pipeline("automatic-speech-recognition", model, {
    progress_callback: (p: any) => {
      self.postMessage({ type: "progress", data: p });
    },
  });
  loadedModel = model;
  self.postMessage({ type: "ready" });
}

async function transcribe(audio: Float32Array, language: string) {
  if (!transcriber) await load("Xenova/whisper-tiny");
  const out = await transcriber(audio, {
    language,
    task: "transcribe",
    chunk_length_s: 30,
    stride_length_s: 5,
  });
  const text = Array.isArray(out) ? out.map((o: any) => o.text).join(" ") : out.text;
  self.postMessage({ type: "result", text: (text || "").trim() });
}

self.onmessage = async (e: MessageEvent) => {
  const { type } = e.data || {};
  try {
    if (type === "load") {
      await load(e.data.model || "Xenova/whisper-tiny");
    } else if (type === "transcribe") {
      await transcribe(e.data.audio, e.data.language || "english");
    }
  } catch (err: any) {
    self.postMessage({ type: "error", message: err?.message || String(err) });
  }
};