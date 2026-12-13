import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Toast, VerifiedBadge } from "../components/ui";
import { useApp } from "../useApp";
import { messageOf } from "../../api/client";
import { speak } from "../../adapters/speech";
import { formatLongDate } from "../format";
import { shareLink } from "../shareLink";
import type { Passport as PassportData, PassportSkill } from "../../api/types";
import { useT } from "../i18n";
import { useLanguage } from "../language";

export default function Passport() {
  const { data, share: makeShare, sharedPassport } = useApp();
  const [params] = useSearchParams();
  const token = params.get("d");
  const isShared = Boolean(token);
  const [shared, setShared] = useState<PassportData | null>(null);
  const [sharedFailed, setSharedFailed] = useState(false);
  const [toast, setToast] = useState("");
  const t = useT();
  const { lang } = useLanguage();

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
      `${t("passportFor" as any)} ${person.name}.`,
      `${items.length} ${t("confirmedSkillsCountSuffix" as any)}.`,
      ...items.map((p) => `${p.skill}. ${p.statement}`),
    ];
    const ok = speak(lines.join(" "), lang === "ar" ? "ar-SA" : "en-US");
    if (!ok) setToast(t("browserCannotReadAloud" as any));
  }

  async function share() {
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
      setToast(t("readOnlyLinkCopied" as any));
    } catch {
      setToast(t("copyAddressFromBar" as any));
    }
  }

  if (isShared && !shared) {
    return (
      <div className="page container">
        <div className="card empty-state">
          <h3>{sharedFailed ? t("thisLinkNotValid" as any) : t("openingSharedPassport" as any)}</h3>
          <p className="muted">
            {sharedFailed
              ? t("askForNewLink" as any)
              : t("readingFromApi" as any)}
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
            {isShared ? t("sharedPassportReadOnly" as any) : t("shareablePassportEyebrow" as any)}
          </p>
          <h1 className="display page-title">{t("witnessedNotSelfRated")}</h1>
          {isShared && (
            <p className="lede">
              {t("openedSharedLink" as any)}
            </p>
          )}
        </div>
        <div className="head-actions">
          {!isShared && (
            <button className="btn btn-ghost" onClick={share}>
              {t("copyLink" as any)}
            </button>
          )}
          <button className="btn btn-ghost" onClick={readAloud}>
            {t("readAloud" as any)}
          </button>
          <button className="btn btn-primary" onClick={() => window.print()}>
            {t("saveAsPdf" as any)}
          </button>
        </div>
      </div>

      <div className="passport-sheet">
        <div className="passport-id">
          <div className="pid-top">
            <span className="brand-mark small-mark">S</span>
            <span className="tiny mono">{t("shawarmaAlDhafra" as any)}</span>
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
            <span className="label">{t("whatCounts" as any)}</span>
            <p>
              {t("whatCountsBody" as any)}
            </p>
          </div>

          <div className="pid-counts">
            <div>
              <strong>{items.length}</strong>
              <small>{t("confirmedSkills")}</small>
            </div>
            <div>
              <strong>{view.counts.pending}</strong>
              <small>{t("awaitingWitness" as any)}</small>
            </div>
            <div>
              <strong>{view.counts.disputed}</strong>
              <small>{t("disputed")}</small>
            </div>
          </div>

          <div className="pid-foot">
            <div>
              <small>{t("verifiedThrough" as any)}</small>
              <strong>{t("eventSupervisors" as any)}</strong>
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
          <h2 className="passport-title">{t("confirmedSkillsTitle" as any)}</h2>
          {items.length === 0 ? (
            <div className="empty-state">
              <h3>{t("noConfirmedSkillsYetPassport" as any)}</h3>
              <p>
                {lang === "ar" ? (
                  <>أرسل إثباتاً من <Link to="/path">مساري</Link>، ثم أكده في صندوق المشرف.</>
                ) : (
                  <>Send a proof from <Link to="/path">My path</Link>, then confirm it in the supervisor inbox.</>
                )}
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
                      <span className="level-tag">{p.level === "Assisted" ? t("assistedLevel") : p.level === "Worked alone" ? t("workedAloneLevel") : p.level === "Led others" ? t("ledOthersLevel") : p.level}</span>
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
                      <strong>{t("confirmedBy" as any)} {p.supervisor.name}</strong>
                      <small>
                        {p.supervisor.role} · {p.supervisor.org}
                      </small>
                    </span>
                  </div>
                  {p.witnessNote && (
                    <p className="witness-note">{t("witnessNote" as any)}: “{p.witnessNote}”</p>
                  )}
                </article>
              ))}
            </div>
          )}

          <div className="passport-note">
            <h3>{t("howToReadPassport" as any)}</h3>
            <ul>
              <li>
                {t("skillConfirmedBySupervisor" as any)}
              </li>
              <li>
                {lang === "ar" ? "المستوى يوضح ما رآه المشرف: بمساعدة، عمل بمفرده، أو قاد الآخرين." : <>The level shows what the supervisor saw: <strong>Assisted</strong>,{" "}<strong>Worked alone</strong> or <strong>Led others</strong>.</>}
              </li>
              <li>
                {t("pendingNotYetSkill" as any)}
              </li>
            </ul>
            <p className="tiny muted">
              {t("demoPassportSample" as any)}
            </p>
          </div>
        </div>
      </div>

      <div className="employer-band">
        <div>
          <p className="eyebrow">{t("forEmployers" as any)}</p>
          <h2 className="display">{t("askForLinkNotStory" as any)}</h2>
          <p className="lede">
            {t("onePageShows" as any)}
          </p>
        </div>
        <Link to="/verify" className="btn btn-cream">
          {t("seeSupervisorSide" as any)}
        </Link>
      </div>

      {toast && <Toast message={toast} onDone={() => setToast("")} />}
    </div>
  );
}
