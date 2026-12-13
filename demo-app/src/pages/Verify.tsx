import { useState } from "react";
import { Link } from "react-router-dom";
import { Toast, VerifiedBadge } from "../components/ui";
import { formatDate, formatLongDate, useStore } from "../store";
import type { Level } from "../types";

const LEVELS: Level[] = ["Assisted", "Worked alone", "Led others"];

export default function Verify() {
  const { pending, state, confirmProof, declineProof, shifts } = useStore();
  const [toast, setToast] = useState("");
  const [openId, setOpenId] = useState<string | null>(pending[0]?.id ?? null);
  const [levels, setLevels] = useState<Record<string, Level>>({});
  const [notes, setNotes] = useState<Record<string, string>>({});

  const confirmed = state.proofs.filter((p) => p.status === "confirmed");
  const declined = state.proofs.filter((p) => p.status === "declined");

  return (
    <div className="page container">
      <div className="supervisor-banner">
        <div>
          <p className="eyebrow">Supervisor view</p>
          <h1 className="display page-title">One request. One tap.</h1>
          <p className="lede">
            You see the statement, the shift and the skill. Confirm only what you saw.
          </p>
        </div>
        <div className="supervisor-id">
          <span className="avatar">AM</span>
          <span>
            <strong>Ali Al Marri</strong>
            <small>Events lead · Al Dhafra Events Office</small>
          </span>
        </div>
      </div>

      <div className="verify-stats">
        <div>
          <span className="mono">{pending.length}</span>
          <small>waiting for you</small>
        </div>
        <div>
          <span className="mono">{confirmed.length}</span>
          <small>confirmed</small>
        </div>
        <div>
          <span className="mono">72h</span>
          <small>target response</small>
        </div>
        <div>
          <span className="mono">{declined.length}</span>
          <small>declined</small>
        </div>
      </div>

      <h2 className="sub-title">Requests</h2>

      {pending.length === 0 && (
        <div className="card empty-state">
          <h3>Inbox clear</h3>
          <p>New proof requests will appear here.</p>
          <Link to="/path" className="btn btn-ghost">
            Add a demo proof
          </Link>
        </div>
      )}

      <div className="verify-list">
        {pending.map((p) => {
          const shift = shifts.find((s) => s.id === p.shiftId);
          const isOpen = openId === p.id;
          const level = levels[p.id] ?? p.level;
          return (
            <article className="card verify-card" key={p.id}>
              <div className="verify-head">
                <span className="avatar">
                  {p.workerName
                    .split(" ")
                    .map((w) => w[0])
                    .join("")
                    .slice(0, 2)}
                </span>
                <div className="verify-who">
                  <h3>
                    {p.workerName} <span className="muted">· {p.workerArea}</span>
                  </h3>
                  <p className="tiny muted">
                    {shift?.event} · {formatDate(p.createdAt)}
                  </p>
                </div>
                <div className="verify-skill">
                  <span className="eyebrow">Skill</span>
                  <strong>{p.skill}</strong>
                  <small>{p.level} · self-rated</small>
                </div>
              </div>

              <blockquote className="statement">“{p.statement}”</blockquote>

              <div className="verify-foot">
                <span className="tiny muted">
                  Shift: {shift?.role} · {p.supervisor.org}
                </span>
                {!isOpen && (
                  <button className="btn btn-primary btn-sm" onClick={() => setOpenId(p.id)}>
                    Review
                  </button>
                )}
              </div>

              {isOpen && (
                <div className="confirm-panel">
                  <div className="confirm-grid">
                    <div className="field block">
                      <span>Confirm the level you saw</span>
                      <div className="radio-row">
                        {LEVELS.map((l) => (
                          <label
                            key={l}
                            className={level === l ? "radio selected" : "radio"}
                          >
                            <input
                              type="radio"
                              name={`level-${p.id}`}
                              checked={level === l}
                              onChange={() =>
                                setLevels((prev) => ({ ...prev, [p.id]: l }))
                              }
                            />
                            {l}
                          </label>
                        ))}
                      </div>
                    </div>
                    <label className="field block">
                      <span>Witness note (optional)</span>
                      <input
                        value={notes[p.id] ?? ""}
                        onChange={(e) =>
                          setNotes((prev) => ({ ...prev, [p.id]: e.target.value }))
                        }
                        placeholder="One line on what you saw"
                      />
                    </label>
                  </div>
                  <div className="confirm-actions">
                    <button
                      className="btn btn-primary"
                      onClick={() => {
                        confirmProof(p.id, level, notes[p.id]);
                        setOpenId(null);
                        setToast(`Confirmed ${p.skill} for ${p.workerName}.`);
                      }}
                    >
                      Confirm skill
                    </button>
                    <button
                      className="btn btn-ghost"
                      onClick={() => {
                        declineProof(p.id);
                        setOpenId(null);
                        setToast(`Declined ${p.skill}. The worker can send it again.`);
                      }}
                    >
                      Decline
                    </button>
                    <span className="tiny muted">
                      Your name is attached to this confirmation.
                    </span>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>

      <h2 className="sub-title">Recently confirmed</h2>
      <div className="history-list">
        {confirmed.length === 0 && <p className="muted small">No confirmations yet.</p>}
        {confirmed.map((p) => (
          <div className="history-row" key={p.id}>
            <div>
              <strong>
                {p.workerName} · {p.skill}
              </strong>
              <small>
                {p.supervisor.name} · {p.level} ·{" "}
                {p.confirmedAt ? formatLongDate(p.confirmedAt) : "—"}
              </small>
              {p.witnessNote && <p className="witness-note">“{p.witnessNote}”</p>}
            </div>
            <VerifiedBadge label={p.level} />
          </div>
        ))}
      </div>

      {toast && <Toast message={toast} onDone={() => setToast("")} />}
    </div>
  );
}
