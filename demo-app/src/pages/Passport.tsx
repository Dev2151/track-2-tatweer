import { useState } from "react";
import { Link } from "react-router-dom";
import { Toast, VerifiedBadge } from "../components/ui";
import { formatLongDate, useStore } from "../store";
import { speak } from "../speech";

export default function Passport() {
  const { state, verified, shiftById } = useStore();
  const [toast, setToast] = useState("");
  // Only this worker's requests. Other workers' pending proofs must not count here.
  const myPending = state.proofs.filter(
    (p) => p.status === "pending" && p.workerName === state.worker.name,
  );
  // The disputed count must match this worker's declined proofs, not a fixed 0.
  const myDeclined = state.proofs.filter(
    (p) => p.status === "declined" && p.workerName === state.worker.name,
  );

  function readAloud() {
    const lines = [
      `Passport for ${state.worker.name}.`,
      `${verified.length} confirmed skills.`,
      ...verified.map((p) => `${p.skill}. ${p.statement}`),
    ];
    // The passport text is in English, so read it with an English voice.
    const ok = speak(lines.join(" "), "en-US");
    if (!ok) setToast("This browser cannot read aloud. Try Chrome or Edge.");
  }
  const w = state.worker;
  const initials = w.name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2);

  async function share() {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setToast("Read-only link copied. Send it to an employer.");
    } catch {
      setToast("Copy the address from the browser bar to share.");
    }
  }

  return (
    <div className="page container">
      <div className="page-head passport-head">
        <div>
          <p className="eyebrow">Shareable passport</p>
          <h1 className="display page-title">Witnessed, not self-rated.</h1>
        </div>
        <div className="head-actions">
          <button className="btn btn-ghost" onClick={share}>
            Copy link
          </button>
          <button className="btn btn-ghost" onClick={readAloud}>
            Read aloud
          </button>
          <button className="btn btn-primary" onClick={() => window.print()}>
            Save as PDF
          </button>
        </div>
      </div>

      <div className="passport-sheet">
        <div className="passport-id">
          <div className="pid-top">
            <span className="brand-mark small-mark">S</span>
            <span className="tiny mono">SHAWARMA · AL DHAFRA</span>
            <span className="tiny mono">SHA-2F9K-04</span>
          </div>

          <div className="pid-person">
            <span className="avatar avatar-xl">{initials}</span>
            <div>
              <h2>{w.name}</h2>
              <p>
                {w.age} · {w.area}
                <br />
                {w.school}
              </p>
            </div>
          </div>

          <p className="pid-tagline">“{w.tagline}”</p>

          <div className="pid-note">
            <span className="label">What counts</span>
            <p>
              A skill appears here only after the supervisor who ran the shift
              confirms it. The worker cannot edit a confirmation.
            </p>
          </div>

          <div className="pid-counts">
            <div>
              <strong>{verified.length}</strong>
              <small>confirmed skills</small>
            </div>
            <div>
              <strong>{myPending.length}</strong>
              <small>awaiting witness</small>
            </div>
            <div>
              <strong>{myDeclined.length}</strong>
              <small>disputed</small>
            </div>
          </div>

          <div className="pid-foot">
            <div>
              <small>Verified through</small>
              <strong>Event supervisors, 2026–27</strong>
            </div>
            <div className="qr" aria-hidden>
              <span />
              <span />
              <span />
              <span />
            </div>
          </div>
        </div>

        <div className="passport-body">
          <h2 className="passport-title">Confirmed skills</h2>
          {verified.length === 0 ? (
            <div className="empty-state">
              <h3>No confirmed skills yet</h3>
              <p>
                Send a proof from <Link to="/path">My path</Link>, then confirm it in
                the supervisor inbox.
              </p>
            </div>
          ) : (
            <div className="confirmed-list">
              {verified.map((p) => {
                const shift = shiftById(p.shiftId);
                return (
                  <article className="confirmed-card" key={p.id}>
                    <div className="confirmed-top">
                      <div>
                        <h3>{p.skill}</h3>
                        <p className="tiny muted">
                          {shift?.event} ·{" "}
                          {p.confirmedAt ? formatLongDate(p.confirmedAt) : formatLongDate(p.createdAt)}
                        </p>
                      </div>
                      <div className="confirmed-tags">
                        <span className="level-tag">{p.level}</span>
                        <VerifiedBadge />
                      </div>
                    </div>
                    <blockquote className="statement small-statement">
                      “{p.statement}”
                    </blockquote>
                    <div className="witness">
                      <span className="avatar avatar-sm">
                        {p.supervisor.name
                          .split(" ")
                          .map((x) => x[0])
                          .join("")
                          .slice(0, 2)}
                      </span>
                      <span>
                        <strong>
                          Confirmed by {p.supervisor.name}
                        </strong>
                        <small>
                          {p.supervisor.role} · {p.supervisor.org}
                        </small>
                      </span>
                    </div>
                    {p.witnessNote && (
                      <p className="witness-note">Witness note: “{p.witnessNote}”</p>
                    )}
                  </article>
                );
              })}
            </div>
          )}

          <div className="passport-note">
            <h3>How to read this passport</h3>
            <ul>
              <li>
                Each skill is confirmed by the supervisor who ran that shift. The worker
                cannot edit a confirmation.
              </li>
              <li>
                The level shows what the supervisor saw: <strong>Assisted</strong>,{" "}
                <strong>Worked alone</strong> or <strong>Led others</strong>.
              </li>
              <li>
                A pending item is not a skill yet. It becomes proof only after a
                confirmation.
              </li>
            </ul>
            <p className="tiny muted">
              Demo passport. Sample people and confirmations are used.
            </p>
          </div>
        </div>
      </div>

      <div className="employer-band">
        <div>
          <p className="eyebrow">For employers</p>
          <h2 className="display">Ask for the link, not the story.</h2>
          <p className="lede">
            One page shows what a young person did, when they did it, and who put their
            name to it.
          </p>
        </div>
        <Link to="/verify" className="btn btn-cream">
          See the supervisor side
        </Link>
      </div>

      {toast && <Toast message={toast} onDone={() => setToast("")} />}
    </div>
  );
}
