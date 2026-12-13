import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Toast, VerifiedBadge } from "../components/ui";
import { formatDate } from "../format";
import { useApp } from "../useApp";
import type { ExtractReply, Level } from "../../api/types";
import { messageOf } from "../../api/client";
import { useLanguage } from "../language";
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

export default function Path() {
  const { data, extract, submitProof } = useApp();
  const { shifts, verified, completedShifts } = data;
  const { lang, speechLang } = useLanguage();
  const [extracted, setExtracted] = useState<ExtractReply | null>(null);

  // This browser remembers the draft, so a closed tab does not lose typing.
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
  const mediaRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const whisperRef = useRef<Whisper | null>(null);

  const myProofs = data.myProofs;

  // The API reads the spoken text and picks the skill and the level.
  async function runExtract(text: string) {
    if (!shift) return;
    try {
      const draft = await extract(shift.id, text);
      setExtracted(draft);
      if (draft.skillMatched) setSkill(draft.skill);
      if (draft.levelMatched) setLevel(draft.level);
      const record = draft.record;
      if (record && record.verified) {
        // The record keeps the words one to one. Put it back in the field, but
        // only when the field still holds exactly those words.
        setStatement((prev) => (prev.trim() === record.said.trim() ? record.text : prev));
      }
    } catch (e) {
      setError(messageOf(e));
    }
  }

  useEffect(() => {
    statementRef.current = statement;
    // Save every keystroke in this browser right away.
    saveText(
      DRAFT_KEY,
      JSON.stringify({ shiftId, skill, level, statement } satisfies ProofDraft),
    );
  }, [shiftId, skill, level, statement]);

  useEffect(() => {
    if (!shift) return;
    // Keep the saved skill when it still fits this shift. Otherwise take
    // the first skill of the shift.
    if (!shift.skills.includes(skill)) setSkill(shift.skills[0]);
    // A draft from the old shift does not describe the new one.
    setExtracted(null);
  }, [shiftId]);

  useEffect(() => {
    return () => {
      try {
        recRef.current?.stop();
      } catch {
        // ignore
      }
      // Leaving the page must close the microphone and stop the model.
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
      setError("This browser cannot record speech. Type your statement instead.");
      return;
    }
    if (listening) {
      recRef.current?.stop();
      setListening(false);
      return;
    }
    // One microphone at a time.
    try {
      if (mediaRef.current && mediaRef.current.state !== "inactive") mediaRef.current.stop();
    } catch {
      // ignore
    }
    const rec = new SpeechRec();
    rec.lang = speechLang;
    rec.interimResults = false;
    rec.continuous = true;
    rec.onresult = (e: any) => {
      let text = "";
      for (let i = e.resultIndex; i < e.results.length; i += 1) {
        text += e.results[i][0].transcript;
      }
      setStatement((prev) => `${prev} ${text.trim()}`.trim());
    };
    rec.onend = () => {
      setListening(false);
      // Turn the spoken text into a structured draft (skill, level).
      // Read the text from the ref: React can run a state updater twice, and
      // a second run must not add another draft.
      const spoken = statementRef.current;
      if (!spoken.trim()) return;
      void runExtract(spoken);
    };
    rec.onerror = () => {
      setListening(false);
      setError("Microphone was blocked. Type your statement instead.");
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
      setError("This browser cannot record audio. Type your statement instead.");
      return;
    }
    // One microphone at a time.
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
          // Do not leave the microphone open when the recorder cannot start.
          stream.getTracks().forEach((t) => t.stop());
          setListening(false);
          setError("This browser cannot record audio. Type your statement instead.");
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
            // Load the model first so we can show a progress bar and fall back.
            setWhisperStatus("loading");
            setWhisperProgress(0);
            try {
              await whisperRef.current.load();
            } catch (loadErr: any) {
              // Fall back to the browser speech API.
              whisperRef.current = null;
              setUseLocal(false);
              setWhisperStatus("");
              setError("Local model failed to load. Switched to browser speech. Click Speak it again.");
              return;
            }
            setWhisperStatus("transcribing");
            setWhisperProgress(0);
            const text = await whisperRef.current.transcribe(
              blob,
              lang === "ar" ? "arabic" : "english",
            );
            if (!text.trim()) {
              setError("No speech was found. Try again or type your statement.");
              return;
            }
            setStatement((prev) => `${prev} ${text}`.trim());
            await runExtract(text);
          } catch (e: any) {
            setError(e?.message || "Local model failed. Type your statement instead.");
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
        setError("Microphone was blocked. Type your statement instead.");
      });
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!shift || !skill) return;
    try {
      // The API checks the word count, the skill and the level.
      await submitProof({ shiftId, skill, statement: statement.trim(), level });
      // Sent. Clear the saved draft so it does not come back next time.
      saveText(DRAFT_KEY, "");
      setStatement("");
      setExtracted(null);
      setError("");
      setToast("Proof sent to the supervisor. You can follow it below.");
    } catch (err) {
      setError(messageOf(err));
    }
  }

  // Dev-only hook for testing Whisper with real audio files.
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
          <p className="eyebrow">My path</p>
          <h1 className="display page-title">Say what you did.</h1>
          <p className="lede">
            Pick a shift you worked, say what you handled, and send it to the supervisor
            who saw you.
          </p>
        </div>
        <Link to="/passport" className="btn btn-ghost">
          Open passport
        </Link>
      </div>

      <div className="path-grid">
        <section className="card form-card">
          <div className="card-head">
            <h2>New proof</h2>
            <span className="tiny muted">
              {completedShifts.length} completed shift
              {completedShifts.length === 1 ? "" : "s"} available
            </span>
          </div>

          <form onSubmit={onSubmit}>
            <label className="field block">
              <span>Shift you worked</span>
              <select value={shiftId} onChange={(e) => setShiftId(e.target.value)}>
                <option value="">Pick a shift you worked</option>
                {completedShifts.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.role} · {formatDate(s.date)}
                  </option>
                ))}
              </select>
            </label>

            {shift && (
              <p className="form-context">
                {shift.event} · supervisor {shift.supervisor.name}
              </p>
            )}

            <div className="field block">
              <span>Skill to prove</span>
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
              <span>What you did</span>
              <textarea
                rows={5}
                value={statement}
                onChange={(e) => setStatement(e.target.value)}
                placeholder="One task and one moment you handled. For example: I set up twelve tables before gates opened. When the shade cloth tore, I found tape and fixed it before the first family arrived."
              />
              <div className="field-foot">
                <span className="tiny muted">{wordCount} words</span>
                <label className="tiny" style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
                  <input
                    type="checkbox"
                    checked={useLocal}
                    onChange={(e) => {
                      // A mode switch must close the open microphone.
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
                  Use local model
                </label>
                <button
                  type="button"
                  className={listening ? "mic-button listening" : "mic-button"}
                  onClick={useLocal ? toggleLocalRecording : toggleDictation}
                  disabled={whisperStatus === "loading" || whisperStatus === "transcribing"}
                >
                  {whisperStatus === "loading"
                    ? `Loading model… ${Math.round(whisperProgress)}%`
                    : whisperStatus === "transcribing"
                      ? `Transcribing…`
                      : listening
                        ? "● Stop recording"
                        : "◉ Speak it"}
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
                  Extracted from speech (voice to JSON):
                  {extracted.record
                    ? " the words are kept one to one."
                    : " the statement model is not running, so the words are as said."}
                </p>
                {!extracted.skillMatched && (
                  <p className="tiny" style={{ margin: "0.25rem 0 0" }}>
                    No skill word was found. Pick the skill yourself below.
                  </p>
                )}
                {!extracted.levelMatched && (
                  <p className="tiny" style={{ margin: "0.15rem 0 0" }}>
                    No level word was found. Keep the level you picked.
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
              <span>Your level on this skill</span>
              <div className="radio-row">
                {LEVELS.map((l) => (
                  <label key={l} className={level === l ? "radio selected" : "radio"}>
                    <input
                      type="radio"
                      name="level"
                      checked={level === l}
                      onChange={() => setLevel(l)}
                    />
                    {l}
                  </label>
                ))}
              </div>
              <p className="tiny muted">
                The supervisor can change this when they confirm.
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
                Clear saved draft
              </button>
            )}
            <button
              className="btn btn-primary"
              disabled={!shift || !skill || !statement.trim()}
            >
              Send to supervisor
            </button>
          </form>
        </section>

        <aside className="path-side">
          <div className="card">
            <h3>Your proof queue</h3>
            <div className="queue">
              {myProofs.length === 0 && (
                <p className="muted small">
                  No proofs yet. Add your first one on the left.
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
                      <span className="pending-badge">Pending</span>
                    ) : (
                      <span className="status-chip muted">Declined</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="card">
            <h3>Confirmed skills</h3>
            {verified.length === 0 ? (
              <p className="muted small">No confirmed skills yet.</p>
            ) : (
              <ul className="mini-list">
                {verified.map((p) => (
                  <li key={p.id}>
                    <span className="check">■</span>
                    <span>
                      <strong>{p.skill}</strong>
                      <small>
                        {p.supervisor.name} · {p.level}
                      </small>
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <Link to="/passport" className="text-link">
              View the full passport →
            </Link>
          </div>

          <div className="tip-card">
            <h4>A good statement</h4>
            <p>
              Name the task, the number and the moment you decided something. Keep it
              under a minute. The supervisor only needs to recognise the work.
            </p>
          </div>
        </aside>
      </div>

      <section className="section-sm">
        <h2 className="sub-title">Shifts you worked</h2>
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
                Use this shift in a proof →
              </button>
            </div>
          ))}
        </div>
      </section>

      {toast && <Toast message={toast} onDone={() => setToast("")} />}
    </div>
  );
}
