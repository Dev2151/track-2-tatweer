import { Link } from "react-router-dom";
import { SectionHead, VerifiedBadge } from "../components/ui";
import { useApp } from "../useApp";
import { useT } from "../i18n";

export default function Home() {
  const { data } = useApp();
  const t = useT();
  const { verified, shifts, pending: myPending, passportNumber } = data;

  const marqueeItems = [
    t("marqueeSpeak"),
    t("marqueeVerify"),
    t("marqueeShare"),
    t("marqueeRecord"),
    t("marqueeConfirm"),
    t("marqueeCarry"),
  ];

  return (
    <>
      <section className="hero">
        <div className="container">
          <div className="hero-tags">
            <span className="tag solid">{t("workingDemo")}</span>
            <span className="tag">{t("alDhafraUae")}</span>
            <span className="tag">{t("seasonalYouthWork")}</span>
            <span className="tag">{t("age1521")}</span>
          </div>

          <div className="hero-grid">
            <div className="hero-copy">
              <p className="hero-thin">{t("voiceToCredential")}</p>
              <h1 className="display hero-title">
                {t("summerJobCareerRecord")}
              </h1>
              <div className="hero-actions">
                <Link to="/shifts" className="btn btn-primary">
                  {t("findAShift")}
                </Link>
                <Link to="/passport" className="btn btn-ghost">
                  {t("seeAPassport")}
                </Link>
              </div>
              <nav className="pagination" aria-label="Screens">
                <Link to="/" className="dot active" aria-label="Home" />
                <Link to="/shifts" className="dot" aria-label="Explore shifts" />
                <Link to="/verify" className="dot" aria-label="Verify" />
              </nav>
            </div>

            <div className="hero-media">
              <img
                src={`${import.meta.env.BASE_URL}hero.jpg`}
                alt="Young event crew setting up an outdoor community event at golden hour"
              />
              <div className="hero-proof-card">
                <div className="proof-top">
                  <span className="tiny mono">{t("howItWorks")}</span>
                </div>
                <p className="proof-skill">{t("sayWhatYouDid")}</p>
                <p className="proof-quote">
                  {t("workShiftSay")}
                </p>
                <div className="proof-foot">
                  <span className="avatar">S</span>
                  <span>
                    <strong>{t("confirmedSkillsOnly")}</strong>
                    <small>{t("nothingFilled")}</small>
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="hero-lede">
            <div>
              <span className="label">{t("problem")}</span>
              <p>
                {t("problemBody")}
              </p>
            </div>
            <div>
              <span className="label">{t("promise")}</span>
              <p>
                {t("speakVerifyShare")}
              </p>
            </div>
          </div>

          <div className="hero-facts">
            <div>
              <span>{t("openShiftsCount")}</span>
              <b>{shifts.length} {t("thisSeason")}</b>
            </div>
            <div>
              <span>{t("yourPassport")}</span>
              <b>{verified.length} {t("confirmedSkillsCount")}</b>
            </div>
            <div>
              <span>{t("waiting")}</span>
              <b>{myPending.length} {t("proofRequests")}</b>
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
            eyebrow={t("problem")}
            title={t("recordDisappearsTitle")}
            lede={t("recordDisappearsLede")}
          />
          <div className="grid three">
            <article className="card problem-card">
              <span className="num">{t("noTraceNum")}</span>
              <h3>{t("noTraceTitle")}</h3>
              <p>
                {t("noTraceBody")}
              </p>
            </article>
            <article className="card problem-card">
              <span className="num">{t("noWitnessNum")}</span>
              <h3>{t("noWitnessTitle")}</h3>
              <p>
                {t("noWitnessBody")}
              </p>
            </article>
            <article className="card problem-card">
              <span className="num">{t("noTrustNum")}</span>
              <h3>{t("noTrustTitle")}</h3>
              <p>
                {t("noTrustBody")}
              </p>
            </article>
          </div>
          <div className="callout mt-lg">
            <b>{t("issueCallout")}</b>
          </div>
        </div>
      </section>

      <section className="section paper">
        <div className="container">
          <SectionHead
            num="02"
            eyebrow={t("ideaEyebrow")}
            title={t("speakVerifyShareTitle")}
            lede={t("threeStepsLede")}
          />
          <div className="steps">
            <article className="step">
              <div className="step-top">
                <b>{t("speakStage")}</b>
                <span>{t("stage01")}</span>
              </div>
              <div className="step-body">
                <p>
                  {t("speakBody")}
                </p>
              </div>
              <div className="step-out">{t("createsShiftRecord")}</div>
            </article>
            <article className="step">
              <div className="step-top">
                <b>{t("verifyStage")}</b>
                <span>{t("stage02")}</span>
              </div>
              <div className="step-body">
                <p>
                  {t("verifyBody")}
                </p>
              </div>
              <div className="step-out">{t("createsTimestamped")}</div>
            </article>
            <article className="step">
              <div className="step-top">
                <b>{t("shareStage")}</b>
                <span>{t("stage03")}</span>
              </div>
              <div className="step-body">
                <p>
                  {t("shareBody")}
                </p>
              </div>
              <div className="step-out">{t("createsShareable")}</div>
            </article>
          </div>
        </div>
      </section>

      <section className="section bone">
        <div className="container">
          <SectionHead
            num="03"
            eyebrow={t("passportEyebrow")}
            title={t("passportTitle")}
            lede={t("passportLede")}
          />
          <div className="split">
            <div>
              <div className="check-list">
                <p>
                  <span className="check">■</span> {t("confirmedByNamedSupervisor")}
                </p>
                <p>
                  <span className="check">■</span> {t("tiedToDatedShift")}
                </p>
                <p>
                  <span className="check">■</span> {t("oneLinkReadable")}
                </p>
                <p>
                  <span className="check">■</span> {t("noCvWriting")}
                </p>
              </div>
              <Link to="/passport" className="btn btn-primary">
                {t("openSamplePassport")}
              </Link>
            </div>

            <div className="passport-preview">
              <div className="pp-head">
                <span>{t("passportLabel")}</span>
                <span className="mono tiny">{passportNumber}</span>
              </div>
              <div className="pp-body">
                <h3 className="pp-name">{t("mariamName")}</h3>
                <p className="pp-meta">{t("mariamMeta")}</p>
                <div className="pp-skill">
                  <div>
                    <strong>{t("noSkillsYetCard")}</strong>
                    <small>{t("skillsAppear")}</small>
                  </div>
                </div>
                <div className="pp-foot">
                  <span className="avatar">MA</span>
                  <span>
                    <strong>{t("witnessedNotSelfRated")}</strong>
                    <small>{verified.length} {t("skillsConfirmedSuffix")} · 0 {t("disputed")}</small>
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
            eyebrow={t("testEyebrow")}
            title={t("testTitle")}
          />
          <div className="stats">
            <div>
              <b>60%</b>
              <span>{t("targetConfirmRate")}</span>
            </div>
            <div>
              <b>3 of 5</b>
              <span>{t("employersSayChangesHire")}</span>
            </div>
            <div>
              <b>{verified.length}</b>
              <span>{t("skillsOnYourPassport")}</span>
            </div>
            <div>
              <b>{myPending.length}</b>
              <span>{t("requestsWithSupervisor")}</span>
            </div>
          </div>
          <div className="statement mt-lg">
            <span className="label">{t("openQuestionLabel")}</span>
            <p>“{t("testTitle")}”</p>
          </div>
        </div>
      </section>

      <section className="cta-wrap">
        <div className="container">
          <div className="cta-band">
            <div>
              <p className="label">{t("startLabel")}</p>
              <h2 className="display">{t("nextShiftCountTwice")}</h2>
              <p>
                {t("onceWagesOnceProof")}
              </p>
            </div>
            <div className="cta-actions">
              <Link to="/shifts" className="btn btn-cream">
                {t("browseShifts")}
              </Link>
              <Link to="/path" className="btn btn-outline-cream">
                {t("addProof")}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
