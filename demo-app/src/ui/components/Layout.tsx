import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { Toast } from "./ui";
import { useApp } from "../useApp";
import { useLanguage } from "../language";
import { useT } from "../i18n";
import { messageOf } from "../../api/client";

const links = [
  { to: "/shifts", key: "findShift" as const },
  { to: "/path", key: "navPath" as const },
  { to: "/verify", key: "navVerify" as const },
  { to: "/passport", key: "navPassport" as const },
];

export default function Layout() {
  const location = useLocation();
  const { data, reset } = useApp();
  const inbox = data.inbox;
  const [toast, setToast] = useState("");
  const { lang, setLang } = useLanguage();
  const t = useT();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [location.pathname]);

  return (
    <div className="site">
      <header className="site-header">
        <div className="container header-inner">
          <Link to="/" className="brand" aria-label="Shawarma home">
            <span className="brand-mark">S</span>
            <span className="brand-text">
              <strong>Shawarma</strong>
              <small>{t("brandSub")}</small>
            </span>
          </Link>
          <nav className="nav" aria-label="Main">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
              >
                {t(l.key)}
                {l.to === "/verify" && inbox.length > 0 && (
                  <span className="nav-count">{inbox.length}</span>
                )}
              </NavLink>
            ))}
          </nav>
          <button
            type="button"
            className="lang-toggle"
            onClick={() => setLang(lang === "ar" ? "en" : "ar")}
            aria-label="Switch language"
          >
            {lang === "ar" ? "English" : "العربية"}
          </button>
          <Link to="/path" className="btn btn-primary btn-sm header-cta">
            {t("startProof")} ↗
          </Link>
        </div>
      </header>

      <main>
        <Outlet />
      </main>

      <footer className="footer">
        <div className="container footer-grid">
          <div>
            <div className="brand footer-brand">
              <span className="brand-mark">S</span>
              <span className="brand-text">
                <strong>Shawarma</strong>
                <small>{t("brandSub")}</small>
            </span>
            </div>
            <p className="muted small">
              {t("promiseBody")}
            </p>
          </div>
          <div>
            <h4>{t("product")}</h4>
            <Link to="/shifts">{t("findShift")}</Link>
            <Link to="/path">{t("navPath")}</Link>
            <Link to="/verify">{t("supervisorInbox")}</Link>
            <Link to="/passport">{t("shareablePassport")}</Link>
          </div>
          <div>
            <h4>{t("team")}</h4>
            <a href="https://github.com/Dev2151" target="_blank" rel="noreferrer">
              Dev2151
            </a>
            <a href="https://github.com/ehenyi-cpu" target="_blank" rel="noreferrer">
              ehenyi-cpu
            </a>
            <span className="muted small">Apache 2.0 · 2026</span>
          </div>
          <div>
            <h4>{t("demo")}</h4>
            <p className="muted small">
              {t("demoNote")}
            </p>
            <button
              className="link-button"
              onClick={() => {
                // One click must not wipe the demo by accident.
                if (!window.confirm(t("resetConfirm"))) return;
                void reset()
                  .then(() => setToast(t("resetDone")))
                  .catch((e) => setToast(messageOf(e)));
              }}
            >
              {t("resetDemo")}
            </button>
          </div>
        </div>
        <div className="container footer-note muted small">
          {t("footerNote")}
        </div>
      </footer>

      {toast && <Toast message={toast} onDone={() => setToast("")} />}
    </div>
  );
}
