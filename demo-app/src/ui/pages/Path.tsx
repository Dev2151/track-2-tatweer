import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Toast, VerifiedBadge } from "../components/ui";
import { formatDate } from "../format";
import { useApp } from "../useApp";
import type { ExtractReply, Level } from "../../api/types";
import { messageOf } from "../../api/client";
import { useLanguage } from "../language";
import { useT } from "../i18n";
import { readSaved, saveText } from "../browserSave";
import { Whisper, transcribeBlob, type WhisperProgress } from "../../adapters/whisper";

const LEVELS: Level[] = ["Assisted", "Worked alone", "Led others"];
const DRAFT_KEY = "shawarma.proof-draft.v1";

interface ProofDraft {
  shiftId: string;
  skill: string;
  level: Level;
  statement: string;
}

function readDraft(): ProofDraft | null {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const d = JSON.parse(raw) as Partial<ProofDraft>;
    if (typeof d.statement !== "string") return null;
    return {
      shiftId: typeof d.shiftId === "string" ? d.shiftId : "",
      skill: typeof d.skill === "string" ? d.skill : "",
      level: LEVELS.includes(d.level as Level) ? (d.level as Level) : "Worked alone",
      statement: d.statement,
    };
  } catch {
    return null;
  }
}

function levelLabel(l: Level, t: (k: any) => string) {
  if (l === "Assisted") return t("assistedLevel");
  if (l === "Worked alone") return t("workedAloneLevel");
  return t("ledOthersLevel");
}

export default function Path() {
  const { data, extract, submitProof } = useApp();
  const { shifts, verified, workableShifts: completedShifts } = data;
  const { lang, speechLang } = useLanguage();
  const t = useT();
  const [extracted, setExtracted] = useState<ExtractReply | null>(null);

  const [draft] = useState<ProofDraft | null>(readDraft);
  const draftShift =
    draft?.shiftId && completedShifts.some((s) => s.id === draft.shiftId)
      ? draft.shiftId
      : "";
  const [shiftId, setShiftId] = useState(draftShift || completedShifts[0]?.id || "");
  const shift = shifts.find((s) => s.id === shiftId);
  const [skill, setSkill] = useState(draft?.skill ?? "");
  const [level, setLevel] = useState<Level>(draft?.level ?? "Worked alone");
  const [statement, setStatement] = useState(draft?.statement ?? "");
  const statementRef = useRef("");
  const wordCount = statement.trim().split(/\s+/).filter(Boolean).length;
  const [listening, setListening] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [useLocal, setUseLocal] = useState(false);
  const [whisperStatus, setWhisperStatus] = useState("");
  const [whisperProgress, setWhisperProgress] = useState(0);
  const recRef = useRef<any>(null);
  const dictationBaseRef = useRef("");
  const mediaRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const whisperRef = useRef<Whisper | null>(null);

  const myProofs = data.myProofs;

  async function runExtract(text: string) {
    if (!shift) return;
    try {
      const draft = await extract(shift.id, text);
      setExtracted(draft);
      if (draft.skillMatched) setSkill(draft.skill);
      if (draft.levelMatched) setLevel(draft.level);
      const record = draft.record;
      if (record && record.verified) {
        setStatement((prev) => (prev.trim() === record.said.trim() ? record.text : prev));
      }
    } catch (e) {
      setError(messageOf(e));
    }
  }

  useEffect(() => {
    statementRef.current = statement;
    saveText(
      DRAFT_KEY,
      JSON.stringify({ shiftId, skill, level, statement } satisfies ProofDraft),
    );
  }, [shiftId, skill, level, statement]);

  useEffect(() => {
    if (!shift) return;
    if (!shift.skills.includes(skill)) setSkill(shift.skills[0]);
    setExtracted(null);
  }, [shiftId]);

  useEffect(() => {
    return () => {
      try {
        recRef.current?.stop();
      } catch {
        // ignore
      }
      try {
        const mr = mediaRef.current;
        if (mr) {
          mr.onstop = null;
          if (mr.state !== "inactive") mr.stop();
          mr.stream.getTracks().forEach((t) => t.stop());
        }
      } catch {
        // ignore
      }
      whisperRef.current?.dispose();
    };
  }, []);

  function toggleDictation() {
    const SpeechRec =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) {
      setError(t("browserCannotRecordSpeech" as any));
      return;
    }
    if (listening) {
      recRef.current?.stop();
      setListening(false);
      return;
    }
    try {
      if (mediaRef.current && mediaRef.current.state !== "inactive") mediaRef.current.stop();
    } catch {
      // ignore
    }
    // Drop any old session first, so two sessions never write the same words.
    const old = recRef.current;
    if (old) {
      old.onresult = null;
      old.onend = null;
      old.onerror = null;
      try {
        old.stop();
      } catch {
        // ignore
      }
    }
    const rec = new SpeechRec();
    rec.lang = speechLang;
    rec.interimResults = false;
    rec.continuous = true;
    // Text that was already in the box when this session started.
    dictationBaseRef.current = statementRef.current.trim();
    rec.onresult = (e: any) => {
      // Rebuild this session's text from its final results only. Chrome can
      // send an old final result again (resultIndex goes back to 0). Adding
      // the new part each time repeated the words, so replace instead.
      let heard = "";
      for (let i = 0; i < e.results.length; i += 1) {
        if (e.results[i].isFinal) heard += ` ${e.results[i][0].transcript}`;
      }
      heard = heard.trim();
      if (!heard) return;
      const base = dictationBaseRef.current;
      const next = base ? `${base} ${heard}` : heard;
      statementRef.current = next;
      setStatement(next);
    };
    rec.onend = () => {
      recRef.current = null;
      setListening(false);
      const spoken = statementRef.current;
      if (!spoken.trim()) return;
      void runExtract(spoken);
    };
    rec.onerror = () => {
      recRef.current = null;
      setListening(false);
      setError(t("microphoneBlocked" as any));
    };
    rec.start();
    recRef.current = rec;
    setListening(true);
    setError("");
  }

  function toggleLocalRecording() {
    if (listening) {
      mediaRef.current?.stop();
      setListening(false);
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setError(t("browserCannotRecordAudio" as any));
      return;
    }
    try {
      recRef.current?.stop();
    } catch {
      // ignore
    }
    navigator.mediaDevices
      .getUserMedia({ audio: true })
      .then((stream) => {
        let mr: MediaRecorder;
        try {
          mr = new MediaRecorder(stream);
        } catch {
          stream.getTracks().forEach((t) => t.stop());
          setListening(false);
          setError(t("browserCannotRecordAudio" as any));
          return;
        }
        chunksRef.current = [];
        mr.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
        };
        mr.onstop = async () => {
          stream.getTracks().forEach((t) => t.stop());
          const blob = new Blob(chunksRef.current, { type: mr.mimeType || "audio/webm" });
          setListening(false);
          setWhisperStatus("transcribing");
          setError("");
          try {
            if (!whisperRef.current) {
              whisperRef.current = new Whisper((p: WhisperProgress) => {
                if (typeof p?.progress === "number") setWhisperProgress(p.progress);
              });
            }
            setWhisperStatus("loading");
            setWhisperProgress(0);
            try {
              await whisperRef.current.load();
            } catch (loadErr: any) {
              whisperRef.current = null;
              setUseLocal(false);
              setWhisperStatus("");
              setError(t("localModelFailedLoad" as any));
              return;
            }
            setWhisperStatus("transcribing");
            setWhisperProgress(0);
            const text = await whisperRef.current.transcribe(
              blob,
              lang === "ar" ? "arabic" : "english",
            );
            if (!text.trim()) {
              setError(t("noSpeechFound" as any));
              return;
            }
            setStatement((prev) => `${prev} ${text}`.trim());
            await runExtract(text);
          } catch (e: any) {
            setError(e?.message || t("localModelFailed" as any));
          } finally {
            setWhisperStatus("");
          }
        };
        mr.start();
        mediaRef.current = mr;
        setListening(true);
        setError("");
      })
      .catch(() => {
        setListening(false);
        setError(t("microphoneBlocked" as any));
      });
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!shift || !skill) return;
    try {
      await submitProof({ shiftId, skill, statement: statement.trim(), level });
      saveText(DRAFT_KEY, "");
      setStatement("");
      setExtracted(null);
      setError("");
      setToast(t("proofSentToast" as any));
    } catch (err) {
      setError(messageOf(err));
    }
  }

  useEffect(() => {
    if (!import.meta.env.DEV) return;
    (window as any).__whisperTest = async (url: string, lang: string, model?: string) => {
      const res = await fetch(url);
      const blob = await res.blob();
      return transcribeBlob(blob, lang, (p) => {
        // eslint-disable-next-line no-console
        console.log("whisper progress", p);
      }, model);
    };
    return () => {
      delete (window as any).__whisperTest;
    };
  }, []);

  return (
    <div className="page container">
      <div className="page-head">
        <div>
          <p className="eyebrow">{t("myPath")}</p>
          <h1 className="display page-title">{t("sayWhatYouDid")}</h1>
          <p className="lede">
            {t("pickShiftWorkedLede" as any)}
          </p>
        </div>
        <Link to="/passport" className="btn btn-ghost">
          {t("openPassportBtn")}
        </Link>
      </div>

      <div className="path-grid">
        <section className="card form-card">
          <div className="card-head">
            <h2>{t("newProof")}</h2>
            <span className="tiny muted">
              {completedShifts.length} {completedShifts.length === 1 ? t("completedShift" as any) : t("completedShiftsPlural" as any)} {t("available" as any)}
            </span>
          </div>

          <form onSubmit={onSubmit}>
            <label className="field block">
              <span>{t("shiftYouWorked" as any)}</span>
              <select value={shiftId} onChange={(e) => setShiftId(e.target.value)}>
                <option value="">{t("pickAShiftYouWorked" as any)}</option>
                {completedShifts.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.role} · {formatDate(s.date)}
                  </option>
                ))}
              </select>
            </label>

            {shift && (
              <p className="form-context">
                {shift.event} · {t("shiftContext" as any)} {shift.supervisor.name}
              </p>
            )}

            <div className="field block">
              <span>{t("skillToProve")}</span>
              <div className="chip-row">
                {shift?.skills.map((sk) => (
                  <button
                    type="button"
                    key={sk}
                    className={sk === skill ? "chip selected" : "chip"}
                    onClick={() => setSkill(sk)}
                  >
                    {sk}
                  </button>
                ))}
              </div>
            </div>

            <div className="field block">
              <span>{t("whatYouDid")}</span>
              <textarea
                rows={5}
                value={statement}
                onChange={(e) => setStatement(e.target.value)}
                placeholder={t("statementPlaceholder" as any)}
              />
              <div className="field-foot">
                <span className="tiny muted">{wordCount} {t("words")}</span>
                <label className="tiny" style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
                  <input
                    type="checkbox"
                    checked={useLocal}
                    onChange={(e) => {
                      if (listening) {
                        try {
                          recRef.current?.stop();
                        } catch {
                          // ignore
                        }
                        try {
                          if (mediaRef.current && mediaRef.current.state !== "inactive") {
                            mediaRef.current.stop();
                          }
                        } catch {
                          // ignore
                        }
                        setListening(false);
                      }
                      setUseLocal(e.target.checked);
                    }}
                  />
                  {t("useLocalModel" as any)}
                </label>
                <button
                  type="button"
                  className={listening ? "mic-button listening" : "mic-button"}
                  onClick={useLocal ? toggleLocalRecording : toggleDictation}
                  disabled={whisperStatus === "loading" || whisperStatus === "transcribing"}
                >
                  {whisperStatus === "loading"
                    ? `${t("loadingModel" as any)} ${Math.round(whisperProgress)}%`
                    : whisperStatus === "transcribing"
                      ? t("transcribing" as any)
                      : listening
                        ? t("stopRecordingButton" as any)
                        : t("speakButton" as any)}
                </button>
              </div>
              {(whisperStatus === "loading" || whisperStatus === "transcribing") ? (
                <div
                  className="whisper-progress"
                  style={{
                    width: "100%",
                    height: "6px",
                    border: "1px solid #000",
                    marginTop: "0.4rem",
                    background: "#fff",
                  }}
                >
                  <div
                    style={{
                      height: "100%",
                      width: (Math.max(2, whisperProgress)) + "%",
                      background: "#000",
                      transition: "width 0.2s",
                    }}
                  />
                </div>
              ) : null}
            </div>

            {extracted && (
              <div className="card" style={{ marginTop: "0.5rem" }}>
                <p className="tiny muted" style={{ margin: 0 }}>
                  {t("extractedFromSpeech" as any)}
                  {extracted.record
                    ? t("wordsKeptVerbatim" as any)
                    : t("statementModelNotRunning" as any)}
                </p>
                {!extracted.skillMatched && (
                  <p className="tiny" style={{ margin: "0.25rem 0 0" }}>
                    {t("noSkillWordFound" as any)}
                  </p>
                )}
                {!extracted.levelMatched && (
                  <p className="tiny" style={{ margin: "0.15rem 0 0" }}>
                    {t("noLevelWordFound" as any)}
                  </p>
                )}
                <pre className="tiny" style={{ margin: "0.4rem 0 0", whiteSpace: "pre-wrap" }}>
                  {JSON.stringify(
                    extracted.record ?? {
                      skill: extracted.skill,
                      level: extracted.level,
                      statement: extracted.statement,
                    },
                    null,
                    2,
                  )}
                </pre>
              </div>
            )}

            <div className="field block">
              <span>{t("yourLevel")}</span>
              <div className="radio-row">
                {LEVELS.map((l) => (
                  <label key={l} className={level === l ? "radio selected" : "radio"}>
                    <input
                      type="radio"
                      name="level"
                      checked={level === l}
                      onChange={() => setLevel(l)}
                    />
                    {levelLabel(l, t)}
                  </label>
                ))}
              </div>
              <p className="tiny muted">
                {t("supervisorCanChange")}
              </p>
            </div>

            {error && <p className="form-error">{error}</p>}

            {statement.trim() && (
              <button
                type="button"
                className="link-button"
                onClick={() => {
                  saveText(DRAFT_KEY, "");
                  setStatement("");
                  setSkill("");
                  setExtracted(null);
                  setError("");
                }}
              >
                {t("clearDraft")}
              </button>
            )}
            <button
              className="btn btn-primary"
              disabled={!shift || !skill || !statement.trim()}
            >
              {t("sendToSupervisor")}
            </button>
          </form>
        </section>

        <aside className="path-side">
          <div className="card">
            <h3>{t("proofQueue")}</h3>
            <div className="queue">
              {myProofs.length === 0 && (
                <p className="muted small">
                  {t("noProofsYet")}
                </p>
              )}
              {myProofs.map((p) => {
                const sh = shifts.find((s) => s.id === p.shiftId);
                return (
                  <div className="queue-item" key={p.id}>
                    <div>
                      <strong>{p.skill}</strong>
                      <small>
                        {sh?.role} · {formatDate(p.createdAt)}
                      </small>
                    </div>
                    {p.status === "confirmed" ? (
                      <VerifiedBadge />
                    ) : p.status === "pending" ? (
                      <span className="pending-badge">{t("pending" as any)}</span>
                    ) : (
                      <span className="status-chip muted">{t("declinedStatus" as any)}</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="card">
            <h3>{t("confirmedSkills")}</h3>
            {verified.length === 0 ? (
              <p className="muted small">{t("noSkillsYet")}</p>
            ) : (
              <ul className="mini-list">
                {verified.map((p) => (
                  <li key={p.id}>
                    <span className="check">■</span>
                    <span>
                      <strong>{p.skill}</strong>
                      <small>
                        {p.supervisor.name} · {levelLabel(p.level as Level, t)}
                      </small>
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <Link to="/passport" className="text-link">
              {t("viewFullPassport")} →
            </Link>
          </div>

          <div className="tip-card">
            <h4>{t("goodStatement")}</h4>
            <p>
              {t("goodStatementBody")}
            </p>
          </div>
        </aside>
      </div>

      <section className="section-sm">
        <h2 className="sub-title">{t("shiftsYouWorked" as any)}</h2>
        <div className="grid two">
          {completedShifts.map((s) => (
            <div className="card worked-card" key={s.id}>
              <span className="tag">{s.category}</span>
              <h3>{s.role}</h3>
              <p className="muted small">
                {s.event} · {formatDate(s.date)} · {s.area}
              </p>
              <div className="skills">
                {s.skills.map((sk) => (
                  <span className="skill-tag" key={sk}>
                    {sk}
                  </span>
                ))}
              </div>
              <button
                className="link-button"
                onClick={() => {
                  setShiftId(s.id);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              >
                {t("useThisShiftInProof" as any)}
              </button>
            </div>
          ))}
        </div>
      </section>

      {toast && <Toast message={toast} onDone={() => setToast("")} />}
    </div>
  );
}
