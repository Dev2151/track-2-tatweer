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
  private pending: ((text: string) => void) | null = null;
  private pendingReject: ((e: Error) => void) | null = null;
  private onProgress?: (p: WhisperProgress) => void;

  constructor(onProgress?: (p: WhisperProgress) => void) {
    this.onProgress = onProgress;
  }

  private ensureWorker(): Worker {
    if (this.worker) return this.worker;
    this.worker = new Worker(new URL("./whisperWorker.ts", import.meta.url), { type: "module" });
    this.worker.onmessage = (e: MessageEvent) => {
      const { type } = e.data || {};
      if (type === "progress") this.onProgress?.(e.data.data);
      else if (type === "ready") {
        this.ready = true;
      } else if (type === "result") {
        this.pending?.(e.data.text);
        this.pending = null;
        this.pendingReject = null;
      } else if (type === "error") {
        this.pendingReject?.(new Error(e.data.message));
        this.pending = null;
        this.pendingReject = null;
      }
    };
    this.worker.onerror = (e) => {
      this.pendingReject?.(new Error(e.message));
      this.pending = null;
      this.pendingReject = null;
    };
    return this.worker;
  }

  load(): Promise<void> {
    if (this.ready) return Promise.resolve();
    if (this.readyPromise) return this.readyPromise;
    const w = this.ensureWorker();
    this.readyPromise = new Promise<void>((resolve, reject) => {
      const check = () => {
        if (this.ready) resolve();
        else setTimeout(check, 200);
      };
      w.postMessage({ type: "load" });
      // Resolve when ready flag flips (polled) or on error.
      const timer = setInterval(() => {
        if (this.ready) {
          clearInterval(timer);
          resolve();
        }
      }, 200);
      // Safety timeout: 5 minutes.
      setTimeout(() => {
        clearInterval(timer);
        if (!this.ready) reject(new Error("Whisper did not load in time."));
      }, 300000);
    });
    return this.readyPromise;
  }

  async transcribe(blob: Blob, language: string): Promise<string> {
    await this.load();
    const audio = await decodeTo16kMono(blob);
    return new Promise<string>((resolve, reject) => {
      this.pending = resolve;
      this.pendingReject = reject;
      this.worker!.postMessage({ type: "transcribe", audio, language }, [audio.buffer]);
    });
  }

  dispose() {
    this.worker?.terminate();
    this.worker = null;
    this.ready = false;
    this.readyPromise = null;
  }
}

// Decode any audio blob to 16 kHz mono Float32Array.
async function decodeTo16kMono(blob: Blob): Promise<Float32Array> {
  const ctx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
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
    await ctx.close();
    return out;
  }
  await ctx.close();
  return mono;
}