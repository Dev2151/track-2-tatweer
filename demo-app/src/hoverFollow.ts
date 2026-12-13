// The card under the mouse tilts toward the mouse (max 5 degrees).
// Tiles next to it tilt the same way, but less (max 2.2 degrees).
// Clickable items (buttons, links, chips) never tilt. While the mouse
// is anywhere on their card, they slide a tiny amount toward the mouse
// (max 3 pixels, so it is easy to miss).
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

const MAX_TILT = 5; // degrees, on the tile under the mouse
const NEIGHBOR_TILT = 2.2; // degrees, on tiles next to it
const NEIGHBOR_GAP = 900; // pixels past the edge where a neighbor still reacts
const MAX_LIFT = 4; // pixels up, on the tile under the mouse
const MAX_SLIDE = 3; // pixels, on clickable items

function edgeDistance(rect: DOMRect, x: number, y: number) {
  const dx = Math.max(rect.left - x, 0, x - rect.right);
  const dy = Math.max(rect.top - y, 0, y - rect.bottom);
  return Math.hypot(dx, dy);
}

function reset(el: HTMLElement) {
  el.style.transform = "";
  el.classList.remove("hover-follow");
  el.classList.remove("hover-slide");
}

function setTilt(tile: HTMLElement, x: number, y: number, maxTilt: number, lift: number) {
  const rect = tile.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const px = Math.min(1, Math.max(0, (x - rect.left) / rect.width));
  const py = Math.min(1, Math.max(0, (y - rect.top) / rect.height));
  const tiltY = (px - 0.5) * 2 * maxTilt;
  const tiltX = (0.5 - py) * 2 * maxTilt;
  const up = -lift * (1 - Math.min(px, py, 1 - px, 1 - py));
  tile.style.transform =
    `perspective(900px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg) translateY(${up.toFixed(1)}px)`;
  tile.classList.add("hover-follow");
}

function setSlide(el: HTMLElement, x: number, y: number) {
  const rect = el.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const dx = Math.max(-MAX_SLIDE, Math.min(MAX_SLIDE, (x - cx) * 0.04));
  const dy = Math.max(-MAX_SLIDE, Math.min(MAX_SLIDE, (y - cy) * 0.04));
  el.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
  el.classList.add("hover-slide");
}

export function initHoverFollow() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!window.matchMedia("(hover: hover)").matches) return;

  const active = new Set<HTMLElement>();
  const track = (el: HTMLElement) => active.add(el);
  const clearAll = () => {
    for (const el of active) reset(el);
    active.clear();
  };

  document.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType && event.pointerType !== "mouse") return;
      const x = event.clientX;
      const y = event.clientY;
      const target = event.target as HTMLElement | null;
      const tile = (target?.closest?.(TILE_SELECTOR) as HTMLElement | null) ?? null;

      clearAll();
      if (!tile) return;

      // The tile under the mouse tilts in full.
      setTilt(tile, x, y, MAX_TILT, MAX_LIFT);
      track(tile);

      // Tiles near the mouse tilt the same way, but less. Distance is
      // measured from the edge, so a tile right next to this one reacts
      // even when the mouse is far from its center.
      for (const el of document.querySelectorAll(TILE_SELECTOR)) {
        const t = el as HTMLElement;
        if (t === tile) continue;
        const rect = t.getBoundingClientRect();
        if (!rect.width) continue;
        const gap = edgeDistance(rect, x, y);
        if (gap > NEIGHBOR_GAP) continue;
        const strength = 1 - gap / NEIGHBOR_GAP;
        setTilt(t, x, y, NEIGHBOR_TILT * strength, MAX_LIFT * 0.4 * strength);
        track(t);
      }

      // Every clickable item in this card slides a tiny amount toward
      // the mouse. It does not need the mouse to be on the item itself.
      for (const el of tile.querySelectorAll(CLICKABLE_SELECTOR)) {
        const c = el as HTMLElement;
        if ((c as HTMLButtonElement).disabled) continue;
        setSlide(c, x, y);
        track(c);
      }
    },
    { passive: true },
  );

  document.addEventListener("pointerleave", clearAll);
  window.addEventListener("blur", clearAll);
}
