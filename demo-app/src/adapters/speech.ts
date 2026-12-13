export function speak(text: string, lang: string): boolean {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return false;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang;
    // Prefer a voice that matches the language.
    // The browser can return no voices on the first call, because it fills
    // the list later. Wait once for that event, and speak either way.
    const synth = window.speechSynthesis;
    const play = () => {
      const voices = synth.getVoices();
      const head = lang.toLowerCase().slice(0, 2);
      const match =
        voices.find((v) => v.lang.toLowerCase() === lang.toLowerCase()) ??
        voices.find((v) => v.lang.toLowerCase().startsWith(head));
      if (match) u.voice = match;
      synth.speak(u);
    };
    if (synth.getVoices().length === 0) {
      let done = false;
      const start = () => {
        if (done) return;
        done = true;
        play();
      };
      window.setTimeout(start, 300);
      synth.addEventListener("voiceschanged", start, { once: true });
    } else {
      play();
    }
    return true;
  } catch {
    return false;
  }
}

export function stopSpeaking() {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

export function hasSpeechSynthesis(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}