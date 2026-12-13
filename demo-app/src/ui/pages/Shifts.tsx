import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Toast } from "../components/ui";
import { formatDate } from "../format";
import { useApp } from "../useApp";
import { useLanguage } from "../language";
import { useT } from "../i18n";
import { messageOf } from "../../api/client";
import { readSaved, saveText } from "../browserSave";

export default function Shifts() {
  const { data, apply, markWorked } = useApp();
  const t = useT();
  const { lang } = useLanguage();
  const { shifts, appliedIds, applications } = data;
  const areas = useMemo(() => [...new Set(shifts.map((s) => s.area))], [shifts]);
  const categories = useMemo(() => [...new Set(shifts.map((s) => s.category))], [shifts]);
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
  }, [shifts, area, category, query, t]);

  const myCount = applications.length;

  const catLabel = (c: string) => {
    switch (c) {
      case "Events": return t("catEvents" as any);
      case "Hospitality": return t("catHospitality" as any);
      case "Logistics": return t("catLogistics" as any);
      case "Media": return t("catMedia" as any);
      case "Community": return t("catCommunity" as any);
      default: return c;
    }
  };

  return (
    <div className="page container">
      <div className="page-head">
        <div>
          <p className="eyebrow">{t("openShiftsDecFeb" as any)}</p>
          <h1 className="display page-title">{t("shortShiftsRealSkills" as any)}</h1>
          <p className="lede">
            {t("everyShiftHas" as any)}
          </p>
        </div>
        <div className="page-badge">
          <span className="mono">{String(myCount).padStart(2, "0")}</span>
          <small>{t("yourShifts")}</small>
        </div>
      </div>

      <div className="filters">
        <label className="field search-field">
          <span className="sr-only">{t("searchShifts" as any)}</span>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("searchPlaceholder")}
          />
        </label>
        <label className="field">
          <span>{t("area")}</span>
          <select value={area} onChange={(e) => setArea(e.target.value)}>
            <option value="All areas">{t("allAreas")}</option>
            {areas.map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>{t("type")}</span>
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="All types">{t("allTypes")}</option>
            {categories.map((c) => (
              <option key={c} value={c}>{catLabel(c)}</option>
            ))}
          </select>
        </label>
        <div className="filter-count">
          <span className="mono">{filtered.length}</span> {t("shown")}
        </div>
      </div>

      <div className="cat-pills" aria-label="Shift types">
        <button
          type="button"
          className={category === "All types" ? "cat-pill active" : "cat-pill"}
          onClick={() => setCategory("All types")}
        >
          {t("popular")}
        </button>
        {categories.map((c) => (
          <button
            type="button"
            key={c}
            className={category === c ? "cat-pill active" : "cat-pill"}
            onClick={() => setCategory(c)}
          >
            {catLabel(c)}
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
                  <span className="tag">{catLabel(s.category)}</span>
                  <span className="tiny muted">{s.slots} {t("places" as any)}</span>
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
                  <small>{t("aedPerHour" as any)}</small>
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
                              .then(() => setToast(lang === "ar" ? `تم تحديد ${s.role} كمنجز. أضف إثباتاً في مساري.` : `Marked ${s.role} as worked. Now add proof on My path.`))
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
                        .then(() => setToast(lang === "ar" ? `تم التقديم على ${s.role}. تحقق من مساري.` : `Applied to ${s.role}. Check My path.`))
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
            <h3>{t("noShifts")}</h3>
            <p>{t("clearSearchOrPick" as any)}</p>
            <button
              className="btn btn-ghost"
              onClick={() => {
                setArea("All areas");
                setCategory("All types");
                setQuery("");
              }}
            >
              {t("clearFilters")}
            </button>
          </div>
        )}
      </div>

      <div className="explore-bar">
        <span>
          {t("balance")}: <strong>{myCount} {t("shiftsWord")}</strong>
        </span>
        <Link to="/path" className="btn btn-buy btn-sm">
          {t("market")} →
        </Link>
      </div>

      <div className="notice">
        <strong>{t("howRecordWorks")}:</strong> {t("howRecordWorksBody")}
      </div>

      {toast && <Toast message={toast} onDone={() => setToast("")} />}
    </div>
  );
}
