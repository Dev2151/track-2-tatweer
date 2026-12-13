import { Link } from "react-router-dom";
import { SectionHead, VerifiedBadge } from "../components/ui";
import MouseEyes from "../components/MouseEyes";
import { useApp } from "../useApp";

const marqueeItems = [
  "Speak ✱",
  "Verify ✱",
  "Share ✱",
  "Record the shift ✱",
  "Confirm the facts ✱",
  "Carry it forward ✱",
];

export default function Home() {
  const { data } = useApp();
  const { verified, shifts, pending: myPending, passportNumber } = data;

  return (
    <>
      <section className="hero">
        <div className="container">
          <div className="hero-tags">
            <span className="tag solid">Working demo</span>
            <span className="tag">Al Dhafra · UAE</span>
            <span className="tag">Seasonal youth work</span>
            <span className="tag">Age 15–21</span>
          </div>

          <div className="hero-grid">
            <div className="hero-copy">
              <p className="hero-thin">A voice-to-credential platform for event work</p>
              <h1 className="display hero-title">
                A summer job can be a career record.
              </h1>
              <div className="hero-actions">
                <Link to="/shifts" className="btn btn-primary">
                  Find a shift
                </Link>
                <Link to="/passport" className="btn btn-ghost">
                  See a passport ↗
                </Link>
              </div>
              <nav className="pagination" aria-label="Screens">
                <Link to="/" className="dot active" aria-label="Home" />
                <Link to="/shifts" className="dot" aria-label="Explore shifts" />
                <Link to="/verify" className="dot" aria-label="Verify" />
              </nav>
              <div style={{ marginTop: "1.2rem" }}>
                <MouseEyes />
                <p className="tiny muted" style={{ marginTop: "0.5rem" }}>
                  Move the mouse. The eyes follow. Hover to straighten.
                </p>
              </div>
            </div>

            <div className="hero-media">
              <img
                src={`${import.meta.env.BASE_URL}hero.jpg`}
                alt="Young event crew setting up an outdoor community event at golden hour"
              />
              <div className="hero-proof-card">
                <div className="proof-top">
                  <VerifiedBadge label="Witness confirmed" />
                  <span className="tiny mono">SHA · 04 DEC</span>
                </div>
                <p className="proof-skill">Crowd flow</p>
                <p className="proof-quote">
                  “I split a blocked queue into two lines and kept the exit clear.”
                </p>
                <div className="proof-foot">
                  <span className="avatar">FA</span>
                  <span>
                    <strong>Fatima Al Ketbi</strong>
                    <small>Stage manager, Liwa Culture Committee</small>
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="hero-lede">
            <div>
              <span className="label">The problem</span>
              <p>
                Event work creates real skills. Then the tent comes down and none of it
                appears on paper.
              </p>
            </div>
            <div>
              <span className="label">The promise</span>
              <p>
                Speak it. A supervisor confirms it. An employer trusts the result.
              </p>
            </div>
          </div>

          <div className="hero-facts">
            <div>
              <span>Open shifts</span>
              <b>{shifts.length} this season</b>
            </div>
            <div>
              <span>Your passport</span>
              <b>{verified.length} confirmed skills</b>
            </div>
            <div>
              <span>Waiting</span>
              <b>{myPending.length} proof requests</b>
            </div>
          </div>
        </div>
      </section>

      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {[...marqueeItems, ...marqueeItems].map((m, i) => (
            <span key={`${m}-${i}`}>{m}</span>
          ))}
        </div>
      </div>

      <section className="section bone">
        <div className="container">
          <SectionHead
            num="01"
            eyebrow="The problem"
            title="The record disappears when the event ends."
            lede="A three-day festival creates real skills: set-up, crowd care, sound checks, cash handling. Then the crew disperses, and none of it appears on paper."
          />
          <div className="grid three">
            <article className="card problem-card">
              <span className="num">01 · No trace</span>
              <h3>No trace</h3>
              <p>
                Seasonal work is paid, supervised and real, but it leaves no CV line, no
                reference and no record of what the young person did.
              </p>
            </article>
            <article className="card problem-card">
              <span className="num">02 · No witness</span>
              <h3>No witness</h3>
              <p>
                A supervisor sees the work firsthand. That memory is not captured, so a
                strong shift counts the same as a no-show.
              </p>
            </article>
            <article className="card problem-card">
              <span className="num">03 · No trust</span>
              <h3>No trust</h3>
              <p>
                Employers cannot test a claim from a short event. Without a witness, a
                skill list is only a promise.
              </p>
            </article>
          </div>
          <div className="callout mt-lg">
            <b>The issue is not a lack of experience. It is a lack of portable
            evidence.</b>
          </div>
        </div>
      </section>

      <section className="section paper">
        <div className="container">
          <SectionHead
            num="02"
            eyebrow="The idea"
            title="Speak. Verify. Share."
            lede="Three steps, built around the person who already watched the work."
          />
          <div className="steps">
            <article className="step">
              <div className="step-top">
                <b>Speak</b>
                <span>Stage 01</span>
              </div>
              <div className="step-body">
                <p>
                  After a shift, the young worker records a short statement: what they
                  did, and one moment they handled. Twenty seconds is enough.
                </p>
              </div>
              <div className="step-out">Creates → a structured shift record</div>
            </article>
            <article className="step">
              <div className="step-top">
                <b>Verify</b>
                <span>Stage 02</span>
              </div>
              <div className="step-body">
                <p>
                  The shift supervisor gets one request. They confirm the skill, set the
                  level, and add one line of witness evidence.
                </p>
              </div>
              <div className="step-out">Creates → a timestamped confirmation</div>
            </article>
            <article className="step">
              <div className="step-top">
                <b>Share</b>
                <span>Stage 03</span>
              </div>
              <div className="step-body">
                <p>
                  The passport shows confirmed skills, not self-ratings. The worker shares
                  one link with an employer or a school.
                </p>
              </div>
              <div className="step-out">Creates → a shareable passport</div>
            </article>
          </div>
        </div>
      </section>

      <section className="section bone">
        <div className="container">
          <SectionHead
            num="03"
            eyebrow="The passport"
            title="Proof a supervisor will put their name on."
            lede="Every line carries the shift, the date, the level and the person who confirmed it."
          />
          <div className="split">
            <div>
              <div className="check-list">
                <p>
                  <span className="check">■</span> Confirmed by a named supervisor, not
                  by the worker
                </p>
                <p>
                  <span className="check">■</span> Tied to a dated shift and a real event
                </p>
                <p>
                  <span className="check">■</span> One link, readable by an employer in
                  under a minute
                </p>
                <p>
                  <span className="check">■</span> No CV writing, no long form
                </p>
              </div>
              <Link to="/passport" className="btn btn-primary">
                Open the sample passport
              </Link>
            </div>

            <div className="passport-preview">
              <div className="pp-head">
                <span>Proof-of-work passport</span>
                <span className="mono tiny">{passportNumber}</span>
              </div>
              <div className="pp-body">
                <h3 className="pp-name">Mariam Al Hosani</h3>
                <p className="pp-meta">19 · Madinat Zayed · Al Dhafra Secondary School</p>
                <div className="pp-skill">
                  <div>
                    <strong>Crowd flow</strong>
                    <small>Liwa Date Festival · 4 Dec 2026</small>
                  </div>
                  <VerifiedBadge />
                </div>
                <div className="pp-skill">
                  <div>
                    <strong>Sound check</strong>
                    <small>Ghayathi Youth Showcase · 6 Dec 2026</small>
                  </div>
                  <VerifiedBadge />
                </div>
                <div className="pp-skill">
                  <div>
                    <strong>Guest welcome</strong>
                    <small>Awaiting supervisor · 10 Dec 2026</small>
                  </div>
                  <span className="pending-badge">Pending</span>
                </div>
                <div className="pp-foot">
                  <span className="avatar">MA</span>
                  <span>
                    <strong>Witnessed, not self-rated.</strong>
                    <small>2 skills confirmed · 0 disputed</small>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section paper">
        <div className="container">
          <SectionHead
            num="04"
            eyebrow="The test"
            title="Will supervisors confirm, and will employers trust the result?"
          />
          <div className="stats">
            <div>
              <b>60%</b>
              <span>Target confirm rate in 72 hours</span>
            </div>
            <div>
              <b>3 of 5</b>
              <span>Employers who say it changes a hire</span>
            </div>
            <div>
              <b>{verified.length}</b>
              <span>Skills on your passport</span>
            </div>
            <div>
              <b>{myPending.length}</b>
              <span>Requests with a supervisor</span>
            </div>
          </div>
          <div className="statement mt-lg">
            <span className="label">The open question</span>
            <p>“Will supervisors confirm, and will employers trust the result?”</p>
          </div>
        </div>
      </section>

      <section className="cta-wrap">
        <div className="container">
          <div className="cta-band">
            <div>
              <p className="label">Start</p>
              <h2 className="display">Your next shift can count twice.</h2>
              <p>
                Once in wages today. Once as proof you can carry tomorrow.
              </p>
            </div>
            <div className="cta-actions">
              <Link to="/shifts" className="btn btn-cream">
                Browse shifts
              </Link>
              <Link to="/path" className="btn btn-outline-cream">
                Add a proof
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
