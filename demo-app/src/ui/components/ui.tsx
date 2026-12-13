import { useEffect, useRef } from "react";

export function VerifiedBadge({ label = "Verified" }: { label?: string }) {
  return (
    <span className="verified">
      <span className="verified-dot" />
      {label}
    </span>
  );
}

export function SectionHead({
  num,
  eyebrow,
  title,
  lede,
}: {
  num?: string;
  eyebrow: string;
  title: string;
  lede?: string;
}) {
  return (
    <div className="section-head">
      <span className="num">{num ?? "§"}</span>
      <div>
        <p className="kicker eyebrow">{eyebrow}</p>
        <h2 className="display">{title}</h2>
        {lede && <p className="lede">{lede}</p>}
      </div>
    </div>
  );
}

export function Toast({ message, onDone }: { message: string; onDone: () => void }) {
  // Keep the latest callback without restarting the timer on every render.
  // A new inline onDone from the page would otherwise reset the countdown
  // each time the page re-renders, for example on every keystroke.
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    const t = setTimeout(() => done.current(), 3200);
    return () => clearTimeout(t);
  }, [message]);
  return (
    <div className="toast" role="status">
      {message}
    </div>
  );
}
