import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Toast } from "../components/ui";
import { formatDate } from "../format";
import { useApp } from "../useApp";
import { useT } from "../i18n";
import { messageOf } from "../../api/client";
import { readSaved, saveText } from "../browserSave";

export default function Shifts() {
  const { data, apply, markWorked } = useApp();
  const t = useT();
  const { shifts, appliedIds, applications } = data;
  // The API is the source of the list, so read the filter choices from it.
  const areas = useMemo(() => [...new Set(shifts.map((s) => s.area))], [shifts]);
  const categories = useMemo(() => [...new Set(shifts.map((s) => s.category))], [shifts]);
  // This browser remembers the search, so it is still there next time.
  const [area, setArea] = useState<string>(() => readSaved("shawarma.shifts-area.v1") || "All areas");
  const [category, setCategory] = useState<string>(
    () => readSaved("shawarma.shifts-type.v1") || "All types",
  );
  const [query, setQuery] = useState(() => readSaved("shawarma.shifts-search.v1"));

  useEffect(() => saveText("shawarma.shifts-area.v1", area), [area]);
  useEffect(() => saveText("shawarma.shifts-type.v1", category), [category]);
  useEffect(() => saveText("shawarma.shifts-search.v1", query), [query]);
  const [toast, setToast] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return shifts.filter((s) => {
      if (area !== "All areas" && s.area !== area) return false;
      if (category !== "All types" && s.category !== category) return false;
      if (!q) return true;
      return `${s.role} ${s.event} ${s.skills.join(" ")} ${s.supervisor.org}`
        .toLowerCase()
        .includes(q);
    });
  }, [shifts, area, category, query]);

  const myCount = applications.length;

  return (
    <div className="page container">
      <div className="page-head">
        <div>
          <p className="eyebrow">Open shifts · December to February</p>
          <h1 className="display page-title">Short shifts. Real skills.</h1>
          <p className="lede">
            Every shift has a named supervisor and a list of skills you can prove
            afterwards. Pay is shown per hour.
          </p>
        </div>
        <div className="page-badge">
          <span className="mono">{String(myCount).padStart(2, "0")}</span>
          <small>your shifts</small>
        </div>
      </div>

      <div className="filters">
        <label className="field search-field">
          <span className="sr-only">Search shifts</span>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("searchPlaceholder")}
          />
        </label>
        <label className="field">
          <span>{t("area")}</span>
          <select value={area} onChange={(e) => setArea(e.target.value)}>
            <option>{t("allAreas")}</option>
            {areas.map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>{t("type")}</span>
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option>{t("allTypes")}</option>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <div className="filter-count">
          <span className="mono">{filtered.length}</span> shown
        </div>
      </div>

      <div className="cat-pills" aria-label="Shift types">
        <button
          type="button"
          className={category === "All types" ? "cat-pill active" : "cat-pill"}
          onClick={() => setCategory("All types")}
        >
          Popular
        </button>
        {categories.map((c) => (
          <button
            type="button"
            key={c}
            className={category === c ? "cat-pill active" : "cat-pill"}
            onClick={() => setCategory(c)}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="shift-list">
        {filtered.map((s) => {
          const done = appliedIds.includes(s.id);
          return (
            <article className="card shift-card" key={s.id}>
              <div className="shift-date">
                <span className="shift-day">
                  {formatDate(s.date).split(" ")[1]}
                </span>
                <span className="shift-month">
                  {formatDate(s.date).split(" ")[2]}
                </span>
                <span className="tiny muted">{s.start}–{s.end}</span>
              </div>

              <div className="shift-body">
                <div className="shift-top">
                  <span className="tag">{s.category}</span>
                  <span className="tiny muted">{s.slots} places</span>
                </div>
                <h3>{s.role}</h3>
                <p className="shift-event">{s.event}</p>
                <p className="shift-blurb">{s.blurb}</p>
                <div className="skills">
                  {s.skills.map((sk) => (
                    <span className="skill-tag" key={sk}>
                      {sk}
                    </span>
                  ))}
                </div>
                <div className="shift-supervisor">
                  <span className="avatar avatar-sm">
                    {s.supervisor.name
                      .split(" ")
                      .map((w) => w[0])
                      .join("")
                      .slice(0, 2)}
                  </span>
                  <span>
                    <strong>{s.supervisor.name}</strong>
                    <small>
                      {s.supervisor.role} · {s.supervisor.org}
                    </small>
                  </span>
                </div>
              </div>

              <div className="shift-side">
                <div className="rate">
                  <span className="mono">{s.rate}</span>
                  <small>AED / hour</small>
                </div>
                <span className="tiny muted">{s.area}</span>
                {done ? (
                  <div className="applied-mark">
                    {applications.find((a) => a.shiftId === s.id)?.status ===
                    "completed" ? (
                      <span className="status-chip done">{t("worked")}</span>
                    ) : (
                      <>
                        <span className="status-chip">{t("applied")}</span>
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => {
                            void markWorked(s.id)
                              .then(() => setToast(`Marked ${s.role} as worked. Now add proof on My path.`))
                              .catch((e) => setToast(messageOf(e)));
                          }}
                        >
                          {t("markWorked")}
                        </button>
                      </>
                    )}
                  </div>
                ) : (
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={() => {
                      void apply(s.id)
                        .then(() => setToast(`Applied to ${s.role}. Check My path.`))
                        .catch((e) => setToast(messageOf(e)));
                    }}
                  >
                    {t("apply")}
                  </button>
                )}
              </div>
            </article>
          );
        })}
        {filtered.length === 0 && (
          <div className="empty-state card">
            <h3>No shifts match these filters</h3>
            <p>Clear the search or pick another area.</p>
            <button
              className="btn btn-ghost"
              onClick={() => {
                setArea("All areas");
                setCategory("All types");
                setQuery("");
              }}
            >
              Clear filters
            </button>
          </div>
        )}
      </div>

      <div className="explore-bar">
        <span>
          Balance: <strong>{myCount} shifts</strong>
        </span>
        <Link to="/path" className="btn btn-buy btn-sm">
          Market →
        </Link>
      </div>

      <div className="notice">
        <strong>How the record works:</strong> after you work a shift, the supervisor
        gets a request to confirm what you did. That confirmation is what appears on
        your passport.
      </div>

      {toast && <Toast message={toast} onDone={() => setToast("")} />}
    </div>
  );
}
