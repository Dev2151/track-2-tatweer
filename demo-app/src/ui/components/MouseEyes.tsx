import { useEffect, useRef, useState } from "react";

export default function MouseEyes() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [pupil, setPupil] = useState({ x: 0, y: 0 });
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy) || 1;
      const max = 9;
      setPupil({ x: (dx / dist) * max, y: (dy / dist) * max });
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  return (
    <div
      ref={containerRef}
      className={`mouse-eyes ${hovered ? "is-hovered" : ""}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      aria-hidden="true"
      title="I am watching you"
    >
      <div className="eye">
        <div
          className="pupil"
          style={{ transform: `translate(${pupil.x}px, ${pupil.y}px)` }}
        />
      </div>
      <div className="eye">
        <div
          className="pupil"
          style={{ transform: `translate(${pupil.x}px, ${pupil.y}px)` }}
        />
      </div>
      <div className="nose" />
    </div>
  );
}
