export interface WhisperProgress {
  status?: string;
  name?: string;
  file?: string;
  progress?: number;
  loaded?: number;
  total?: number;
}

export class Whisper {
  private worker: Worker | null = null;
  private ready = false;
  private readyPromise: Promise<void> | null = null;
  private loadResolve: ((v: void) => void) | null = null;
  private loadReject: ((e: Error) => void) | null = null;
  private loadTimer: ReturnType<typeof setTimeout> | null = null;
  private pending: ((text: string) => void) | null = null;
  private pendingReject: ((e: Error) => void) | null = null;
  private onProgress?: (p: WhisperProgress) => void;
  private model: string;

  constructor(onProgress?: (p: WhisperProgress) => void, model: string = "Xenova/whisper-tiny") {
    this.onProgress = onProgress;
    this.model = model;
  }

  private clearLoadTimer() {
    if (this.loadTimer !== null) {
      clearTimeout(this.loadTimer);
      this.loadTimer = null;
    }
  }

  // End a pending load: settle the promise and stop the worker, so a model
  // that never arrives does not stay alive in the background.
  private failLoad(err: Error) {
    this.clearLoadTimer();
    const reject = this.loadReject;
    this.loadResolve = null;
    this.loadReject = null;
    this.readyPromise = null;
    this.worker?.terminate();
    this.worker = null;
    this.ready = false;
    reject?.(err);
  }

  private ensureWorker(): Worker {
    if (this.worker) return this.worker;
    this.worker = new Worker(new URL("./whisperWorker.ts", import.meta.url), { type: "module" });
    this.worker.onmessage = (e: MessageEvent) => {
      const { type } = e.data || {};
      if (type === "progress") this.onProgress?.(e.data.data);
      else if (type === "ready") {
        this.ready = true;
        this.clearLoadTimer();
        this.loadResolve?.();
        this.loadResolve = null;
        this.loadReject = null;
      } else if (type === "error") {
        const err = new Error(e.data.message);
        if (this.loadReject) this.failLoad(err);
        if (this.pendingReject) {
          this.pendingReject(err);
          this.pending = null;
          this.pendingReject = null;
        }
      } else if (type === "result") {
        this.pending?.(e.data.text);
        this.pending = null;
        this.pendingReject = null;
      }
    };
    this.worker.onerror = (e) => {
      // The worker itself failed to start, so no message will ever arrive.
      // Fail the load now instead of waiting for the safety timeout.
      const err = new Error(e.message || "The speech model worker failed to start.");
      if (this.loadReject) this.failLoad(err);
      if (this.pendingReject) {
        this.pendingReject(err);
        this.pending = null;
        this.pendingReject = null;
      }
    };
    return this.worker;
  }

  load(): Promise<void> {
    if (this.ready) return Promise.resolve();
    if (this.readyPromise) return this.readyPromise;
    const w = this.ensureWorker();
    this.readyPromise = new Promise<void>((resolve, reject) => {
      this.loadResolve = resolve;
      this.loadReject = reject;
      w.postMessage({ type: "load", model: this.model });
      // Safety timeout: 5 minutes.
      this.loadTimer = setTimeout(() => {
        this.loadTimer = null;
        if (!this.ready) this.failLoad(new Error("Whisper did not load in time."));
      }, 300000);
    });
    return this.readyPromise;
  }

  async transcribe(blob: Blob, language: string): Promise<string> {
    await this.load();
    const audio = await decodeTo16kMono(blob);
    const worker = this.worker;
    if (!worker) throw new Error("Whisper was closed before the audio was ready.");
    return new Promise<string>((resolve, reject) => {
      this.pending = resolve;
      this.pendingReject = reject;
      worker.postMessage({ type: "transcribe", audio, language }, [audio.buffer]);
    });
  }

  dispose() {
    this.clearLoadTimer();
    this.worker?.terminate();
    this.worker = null;
    this.ready = false;
    this.readyPromise = null;
  }
}

// Convenience helper used by dev-only test hooks.
export async function transcribeBlob(
  blob: Blob,
  lang: string,
  onProgress?: (p: WhisperProgress) => void,
  model: string = "Xenova/whisper-tiny",
): Promise<string> {
  const w = new Whisper(onProgress, model);
  await w.load();
  const text = await w.transcribe(blob, lang);
  w.dispose();
  return text;
}

// Decode any audio blob to 16 kHz mono Float32Array.
async function decodeTo16kMono(blob: Blob): Promise<Float32Array> {
  // Some browsers refuse a forced sample rate, so open the context as it is
  // and resample the audio below.
  const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
  try {
    const buf = await blob.arrayBuffer();
    const decoded = await ctx.decodeAudioData(buf);
    // Mix down to mono.
    const channels = decoded.numberOfChannels;
    const length = decoded.length;
    const mono = new Float32Array(length);
    for (let c = 0; c < channels; c += 1) {
      const data = decoded.getChannelData(c);
      for (let i = 0; i < length; i += 1) mono[i] += data[i] / channels;
    }
    // Resample if needed.
    if (decoded.sampleRate !== 16000) {
      const ratio = decoded.sampleRate / 16000;
      const newLen = Math.round(length / ratio);
      const out = new Float32Array(newLen);
      for (let i = 0; i < newLen; i += 1) {
        const src = i * ratio;
        const i0 = Math.floor(src);
        const i1 = Math.min(i0 + 1, length - 1);
        const frac = src - i0;
        out[i] = mono[i0] * (1 - frac) + mono[i1] * frac;
      }
      return out;
    }
    return mono;
  } finally {
    // A broken file must not leave the audio context open.
    await ctx.close();
  }
}
