// Phone tilt: when you tilt the phone, the cards tilt the same way.
// iPhone needs permission first (a tap). Android does not.
// It reads the tilt sensor and turns it into a small tilt on visible cards.
// Cards near the middle tilt most. Cards at the edge tilt less.
// Buttons inside a card slide a tiny amount. They do not tilt.

const TILE_SELECTOR = [
  ".card",
  ".hero-lede > div",
  ".hero-facts > div",
  ".stats > div",
  ".verify-stats > div",
  ".step",
  ".passport-preview",
  ".page-badge",
  ".explore-bar",
  ".check-list p",
  ".history-row",
  ".queue-item",
  ".filters",
  ".callout",
  ".notice",
  ".tag",
].join(", ");

const CLICKABLE_SELECTOR = [
  "a",
  "button",
  ".btn",
  ".chip",
  ".cat-pill",
  ".radio",
  ".mic-button",
  ".lang-toggle",
  ".nav-link",
  ".link-button",
  ".text-link",
  "label",
].join(", ");

const MAX_TILT = 6; // degrees, on the tile closest to the screen centre
const MAX_SLIDE = 3; // pixels, on clickable items
const FULL_TILT_AT = 18; // degrees of phone tilt for a full effect

// iOS needs this type. Other browsers do not have it.
type DeviceOrientationPermission = {
  requestPermission?: () => Promise<string>;
};

let started = false;
let smoothedGamma = 0;
let smoothedBeta = 0;
let hasBase = false;
let baseGamma = 0;
let baseBeta = 0;

function hasSensor() {
  const w = window as unknown as Record<string, unknown>;
  return "DeviceOrientationEvent" in w;
}

function needsPermission() {
  // Real iPhones have requestPermission. Some desktop browsers copy the
  // same name but never answer, so also check the device is a phone.
  const isPhone = /iphone|ipad|ipod/i.test(navigator.userAgent);
  if (!isPhone) return false;
  const ctor = (window as unknown as { DeviceOrientationEvent?: DeviceOrientationPermission })
    .DeviceOrientationEvent;
  return typeof ctor?.requestPermission === "function";
}

function reset(el: HTMLElement) {
  el.style.transform = "";
  el.classList.remove("gyro-follow");
  el.classList.remove("gyro-slide");
}

function applyTilt(tile: HTMLElement, tiltX: number, tiltY: number, strength: number) {
  const rotX = tiltX * strength;
  const rotY = tiltY * strength;
  if (Math.abs(rotX) < 0.05 && Math.abs(rotY) < 0.05) return;
  tile.style.transform =
    `perspective(900px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
  tile.classList.add("gyro-follow");
}

function applySlide(el: HTMLElement, tiltY: number, tiltX: number) {
  const dx = Math.max(-MAX_SLIDE, Math.min(MAX_SLIDE, tiltY * 0.15));
  const dy = Math.max(-MAX_SLIDE, Math.min(MAX_SLIDE, tiltX * 0.15));
  el.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
  el.classList.add("gyro-slide");
}

function onOrientation(event: DeviceOrientationEvent) {
  if (event.gamma == null || event.beta == null) return;
  const gamma = event.gamma;
  const beta = event.beta;

  if (!hasBase) {
    baseGamma = gamma;
    baseBeta = beta;
    smoothedGamma = gamma;
    smoothedBeta = beta;
    hasBase = true;
  } else {
    smoothedGamma += (gamma - smoothedGamma) * 0.12;
    smoothedBeta += (beta - smoothedBeta) * 0.12;
  }

  const relGamma = smoothedGamma - baseGamma;
  const relBeta = smoothedBeta - baseBeta;
  const tiltY = Math.max(-MAX_TILT, Math.min(MAX_TILT, (relGamma / FULL_TILT_AT) * MAX_TILT));
  const tiltX = Math.max(-MAX_TILT, Math.min(MAX_TILT, (-relBeta / FULL_TILT_AT) * MAX_TILT));

  const vh = window.innerHeight || 1;
  const whenVisible = (el: HTMLElement): number => {
    const r = el.getBoundingClientRect();
    if (r.height === 0 || r.bottom < -80 || r.top > vh + 80) return -1;
    const cy = r.top + r.height / 2;
    const dist = Math.abs(cy - vh / 2) / (vh / 2);
    return Math.max(0, 1 - dist);
  };

  const tiles = document.querySelectorAll(TILE_SELECTOR);
  tiles.forEach((node) => {
    const tile = node as HTMLElement;
    const strength = whenVisible(tile);
    if (strength < 0) {
      if (tile.classList.contains("gyro-follow")) reset(tile);
      return;
    }
    applyTilt(tile, tiltX, tiltY, 0.35 + strength * 0.65);
  });

  // Buttons inside near-centre cards slide a tiny amount. No tilt.
  tiles.forEach((node) => {
    const tile = node as HTMLElement;
    if (whenVisible(tile) < 0.4) return;
    tile.querySelectorAll(CLICKABLE_SELECTOR).forEach((cNode) => {
      const c = cNode as HTMLElement;
      if ((c as HTMLButtonElement).disabled) return;
      applySlide(c, tiltY, tiltX);
    });
  });
}

function startListening() {
  if (started) return;
  started = true;
  window.addEventListener("deviceorientation", onOrientation, { passive: true });
  document.body.classList.add("gyro-on");
  document.documentElement.classList.add("gyro-on");
}

async function askPermission() {
  const ctor = (window as unknown as { DeviceOrientationEvent?: DeviceOrientationPermission })
    .DeviceOrientationEvent;
  try {
    const result = await ctor?.requestPermission?.();
    if (result === "granted") startListening();
  } catch {
    // No permission. The mouse hover effect still works.
  }
}

export function initGyroFollow() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!hasSensor()) return;

  if (needsPermission()) {
    // iPhone: show a small button. One tap asks for permission.
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "gyro-btn";
    btn.textContent = "Tilt cards with phone";
    btn.addEventListener("click", () => {
      void askPermission().finally(() => btn.remove());
    });
    document.body.appendChild(btn);
  } else {
    startListening();
  }
}
