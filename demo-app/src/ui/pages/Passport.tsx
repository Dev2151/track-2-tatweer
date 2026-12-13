import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Toast, VerifiedBadge } from "../components/ui";
import { useApp } from "../useApp";
import { messageOf } from "../../api/client";
import { speak } from "../../adapters/speech";
import { formatLongDate } from "../format";
import { shareLink } from "../shareLink";
import type { Passport as PassportData, PassportSkill } from "../../api/types";

export default function Passport() {
  const { data, share: makeShare, sharedPassport } = useApp();
  const [params] = useSearchParams();
  const token = params.get("d");
  const isShared = Boolean(token);
  // A link from another phone opens a read-only copy from the API.
  const [shared, setShared] = useState<PassportData | null>(null);
  const [sharedFailed, setSharedFailed] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    setShared(null);
    setSharedFailed(false);
    if (!token) return;
    let live = true;
    sharedPassport(token)
      .then((passport) => {
        if (live) setShared(passport);
      })
      .catch((e) => {
        if (!live) return;
        setSharedFailed(true);
        setToast(messageOf(e));
      });
    return () => {
      live = false;
    };
  }, [token, sharedPassport]);

  const view = shared ?? data.passport;
  const person = {
    name: view.name,
    age: view.age,
    area: view.area,
    school: view.school,
    tagline: view.tagline,
  };
  const number = view.number;
  const items: PassportSkill[] = view.skills;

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
    // The API makes a token. The link shows the confirmed skills only, and the
    // other person can only read it.
    let nextToken: string;
    try {
      nextToken = await makeShare();
    } catch (e) {
      setToast(messageOf(e));
      return;
    }
    const link = shareLink(window.location.href, nextToken);
    try {
      await navigator.clipboard.writeText(link);
      setToast("Read-only link copied. Open it on another phone.");
    } catch {
      setToast("Copy the address from the browser bar to share.");
    }
  }

  if (isShared && !shared) {
    return (
      <div className="page container">
        <div className="card empty-state">
          <h3>{sharedFailed ? "This link is not valid" : "Opening the shared passport"}</h3>
          <p className="muted">
            {sharedFailed
              ? "Ask for a new link from the worker's passport."
              : "Reading it from the API…"}
          </p>
        </div>
      </div>
    );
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
            {isShared ? "Shared passport · read only" : "Shareable passport"}
          </p>
          <h1 className="display page-title">Witnessed, not self-rated.</h1>
          {isShared && (
            <p className="lede">
              You opened a shared link. It shows the confirmed skills only, and you
              cannot change it.
            </p>
          )}
        </div>
        <div className="head-actions">
          {!isShared && (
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
              <strong>{view.counts.pending}</strong>
              <small>awaiting witness</small>
            </div>
            <div>
              <strong>{view.counts.disputed}</strong>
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
              {items.map((p, i) => (
                <article className="confirmed-card" key={`${p.skill}-${i}`}>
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
