import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Toast, VerifiedBadge } from "../components/ui";
import { useApp } from "../useApp";
import { encodeShare, decodeShare, shareUrl } from "../../core/share";
import { speak } from "../../adapters/speech";
import type { Level, Supervisor } from "../../core/types";

interface PassportItem {
  id: string;
  skill: string;
  level: Level;
  statement: string;
  event: string;
  date: string;
  supervisor: Supervisor;
  witnessNote?: string;
}

export default function Passport() {
  const { state, verified, pending, shiftById, passportNumber, formatLongDate } = useApp();
  const [params] = useSearchParams();
  // A link from another phone carries its own confirmed skills.
  const shared = useMemo(() => decodeShare(params.get("d")), [params]);
  const [toast, setToast] = useState("");

  const person = shared
    ? {
        name: shared.name,
        age: shared.age,
        area: shared.area,
        school: shared.school,
        tagline: shared.tagline,
      }
    : state.worker;
  const number = shared ? shared.number : passportNumber;

  const items: PassportItem[] = shared
    ? shared.skills.map((s, i) => ({
        id: `shared-${i}`,
        skill: s.skill,
        level: s.level,
        statement: s.statement,
        event: s.event,
        date: s.date,
        supervisor: {
          name: s.supervisorName,
          role: s.supervisorRole,
          org: s.supervisorOrg,
        },
        witnessNote: s.witnessNote,
      }))
    : verified.map((p) => ({
        id: p.id,
        skill: p.skill,
        level: p.level,
        statement: p.statement,
        event: shiftById(p.shiftId)?.event ?? "",
        date: p.confirmedAt || p.createdAt,
        // The person who confirmed it, not the name on the shift.
        supervisor: p.confirmedBy ?? p.supervisor,
        witnessNote: p.witnessNote,
      }));

  const disputed = shared
    ? 0
    : state.proofs.filter(
        (p) => p.status === "declined" && p.workerName === state.worker.name,
      ).length;

  function readAloud() {
    const lines = [
      `Passport for ${person.name}.`,
      `${items.length} confirmed skills.`,
      ...items.map((p) => `${p.skill}. ${p.statement}`),
    ];
    // The passport text is in English, so read it with an English voice.
    const ok = speak(lines.join(" "), "en-US");
    if (!ok) setToast("This browser cannot read aloud. Try Chrome or Edge.");
  }

  async function share() {
    // The link holds the confirmed skills, so it opens on another phone with no
    // server. The other person only reads it.
    const link = shareUrl(window.location.href, encodeShare(state));
    try {
      await navigator.clipboard.writeText(link);
      setToast("Read-only link copied. Open it on another phone.");
    } catch {
      setToast("Copy the address from the browser bar to share.");
    }
  }

  const initials = person.name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2);

  return (
    <div className="page container">
      <div className="page-head passport-head">
        <div>
          <p className="eyebrow">
            {shared ? "Shared passport · read only" : "Shareable passport"}
          </p>
          <h1 className="display page-title">Witnessed, not self-rated.</h1>
          {shared && (
            <p className="lede">
              You opened a shared link. It shows the confirmed skills only, and you
              cannot change it.
            </p>
          )}
        </div>
        <div className="head-actions">
          {!shared && (
            <button className="btn btn-ghost" onClick={share}>
              Copy link
            </button>
          )}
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
            <span className="tiny mono">{number}</span>
          </div>

          <div className="pid-person">
            <span className="avatar avatar-xl">{initials}</span>
            <div>
              <h2>{person.name}</h2>
              <p>
                {person.age} · {person.area}
                <br />
                {person.school}
              </p>
            </div>
          </div>

          <p className="pid-tagline">“{person.tagline}”</p>

          <div className="pid-note">
            <span className="label">What counts</span>
            <p>
              A skill appears here only after the supervisor who ran the shift
              confirms it. The worker cannot edit a confirmation.
            </p>
          </div>

          <div className="pid-counts">
            <div>
              <strong>{items.length}</strong>
              <small>confirmed skills</small>
            </div>
            <div>
              <strong>{shared ? 0 : pending.length}</strong>
              <small>awaiting witness</small>
            </div>
            <div>
              <strong>{disputed}</strong>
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
          {items.length === 0 ? (
            <div className="empty-state">
              <h3>No confirmed skills yet</h3>
              <p>
                Send a proof from <Link to="/path">My path</Link>, then confirm it in
                the supervisor inbox.
              </p>
            </div>
          ) : (
            <div className="confirmed-list">
              {items.map((p) => (
                <article className="confirmed-card" key={p.id}>
                  <div className="confirmed-top">
                    <div>
                      <h3>{p.skill}</h3>
                      <p className="tiny muted">
                        {p.event} · {formatLongDate(p.date)}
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
                      <strong>Confirmed by {p.supervisor.name}</strong>
                      <small>
                        {p.supervisor.role} · {p.supervisor.org}
                      </small>
                    </span>
                  </div>
                  {p.witnessNote && (
                    <p className="witness-note">Witness note: “{p.witnessNote}”</p>
                  )}
                </article>
              ))}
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
