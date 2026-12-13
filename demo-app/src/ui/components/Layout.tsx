import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { Toast } from "./ui";
import { useApp } from "../useApp";
import { useLanguage } from "../language";
import { messageOf } from "../../api/client";
import { applyTheme, getTheme, saveTheme, type ThemeName } from "../theme";

const links = [
  { to: "/shifts", label: "Find a shift" },
  { to: "/path", label: "My path" },
  { to: "/verify", label: "Verify" },
  { to: "/passport", label: "Passport" },
];

export default function Layout() {
  const location = useLocation();
  const { data, reset } = useApp();
  const inbox = data.inbox;
  const [toast, setToast] = useState("");
  const { lang, setLang } = useLanguage();
  const [theme, setThemeState] = useState<ThemeName>(getTheme);

  const chooseTheme = (name: ThemeName) => {
    setThemeState(name);
    saveTheme(name);
  };

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [location.pathname]);

  return (
    <div className={`site theme-${theme}`}>
      <header className="site-header">
        <div className="container header-inner">
          <Link to="/" className="brand" aria-label="Shawarma home">
            <span className="brand-mark">S</span>
            <span className="brand-text">
              <strong>Shawarma</strong>
              <small>Proof of skill · Al Dhafra</small>
            </span>
          </Link>
          <nav className="nav" aria-label="Main">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
              >
                {l.label}
                {l.to === "/verify" && inbox.length > 0 && (
                  <span className="nav-count">{inbox.length}</span>
                )}
              </NavLink>
            ))}
          </nav>
          <div className="style-switch" role="group" aria-label="Style">
            <button
              type="button"
              className="style-btn"
              aria-pressed={theme === "neo"}
              onClick={() => chooseTheme("neo")}
            >
              Neo-brutal
            </button>
            <button
              type="button"
              className="style-btn"
              aria-pressed={theme === "pixel"}
              onClick={() => chooseTheme("pixel")}
            >
              Pixel
            </button>
            <button
              type="button"
              className="style-btn"
              aria-pressed={theme === "clay"}
              onClick={() => chooseTheme("clay")}
            >
              Clay
            </button>
          </div>
          <button
            type="button"
            className="lang-toggle"
            onClick={() => setLang(lang === "ar" ? "en" : "ar")}
            aria-label="Switch language"
          >
            {lang === "ar" ? "English" : "العربية"}
          </button>
          <Link to="/path" className="btn btn-primary btn-sm header-cta">
            Start a proof ↗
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
                <small>Proof of skill · Al Dhafra</small>
              </span>
            </div>
            <p className="muted small">
              Seasonal youth work in Al Dhafra, turned into a record that lasts.
            </p>
          </div>
          <div>
            <h4>Product</h4>
            <Link to="/shifts">Find a shift</Link>
            <Link to="/path">My path</Link>
            <Link to="/verify">Supervisor inbox</Link>
            <Link to="/passport">Shareable passport</Link>
          </div>
          <div>
            <h4>The team</h4>
            <a href="https://github.com/Dev2151" target="_blank" rel="noreferrer">
              Dev2151
            </a>
            <a href="https://github.com/ehenyi-cpu" target="_blank" rel="noreferrer">
              ehenyi-cpu
            </a>
            <span className="muted small">Apache 2.0 · 2026</span>
          </div>
          <div>
            <h4>Demo</h4>
            <p className="muted small">
              All people, shifts and confirmations here are sample data. Your changes
              are saved on the demo server.
            </p>
            <button
              className="link-button"
              onClick={() => {
                // One click must not wipe the demo by accident.
                if (!window.confirm("Clear all demo changes and start again?")) return;
                void reset()
                  .then(() => setToast("Demo data reset. The sample requests are back."))
                  .catch((e) => setToast(messageOf(e)));
              }}
            >
              Reset demo data
            </button>
          </div>
        </div>
        <div className="container footer-note muted small">
          Built from the Shawarma proposal. Speak it. A supervisor confirms it. An
          employer trusts it.
        </div>
      </footer>

      {toast && <Toast message={toast} onDone={() => setToast("")} />}
    </div>
  );
}
