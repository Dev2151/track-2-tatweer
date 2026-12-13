// Items that already lift on hover also turn a little toward the mouse.
// The tilt is small (max 5 degrees) and follows where the mouse is on the item.
const SELECTOR = [
  ".card",
  ".btn",
  ".chip",
  ".cat-pill",
  ".radio",
  ".mic-button",
  ".lang-toggle",
  ".nav-link",
  ".hero-lede > div",
  ".hero-facts > div",
  ".stats > div",
  ".verify-stats > div",
  ".tag",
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
].join(", ");

const MAX_TILT = 5; // degrees
const MAX_LIFT = 4; // pixels

export function initHoverFollow() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!window.matchMedia("(hover: hover)").matches) return;

  let current: HTMLElement | null = null;

  function clear() {
    if (!current) return;
    current.style.transform = "";
    current.classList.remove("hover-follow");
    current = null;
  }

  document.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType && event.pointerType !== "mouse") return;
      const target = (event.target as HTMLElement | null)?.closest?.(SELECTOR) as HTMLElement | null;
      if (!target) {
        clear();
        return;
      }
      if (target !== current) {
        clear();
        current = target;
        current.classList.add("hover-follow");
      }
      const rect = current.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      // Mouse position on the item: 0 at the left/top edge, 1 at the right/bottom edge.
      const px = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
      const py = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
      const tiltY = (px - 0.5) * 2 * MAX_TILT;
      const tiltX = (0.5 - py) * 2 * MAX_TILT;
      const lift = -MAX_LIFT * (1 - Math.min(px, py, 1 - px, 1 - py));
      current.style.transform =
        `perspective(900px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg) translateY(${lift.toFixed(1)}px)`;
    },
    { passive: true },
  );

  document.addEventListener("pointerleave", clear);
  window.addEventListener("blur", clear);
}
