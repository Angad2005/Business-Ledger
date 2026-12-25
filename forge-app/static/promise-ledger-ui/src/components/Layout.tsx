import { useEffect, useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { isLocalPreview } from "../services/forge-bridge/bridge";

function ThemeToggle() {
  const [dark, setDark] = useState(() => localStorage.getItem("pl-theme") === "dark");
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "";
    localStorage.setItem("pl-theme", dark ? "dark" : "light");
  }, [dark]);
  return (
    <button
      className="pl-nav-link"
      style={{ margin: "auto 12px 0", cursor: "pointer", background: "none", border: "none", width: "calc(100% - 24px)", textAlign: "left" }}
      onClick={() => setDark((d) => !d)}
    >
      <span className="pl-nav-icon">{dark ? "☀" : "☾"}</span>
      {dark ? "Light mode" : "Dark mode"}
    </button>
  );
}

const NAV = [
  { to: "/", label: "Overview", icon: "◈", end: true },
  { to: "/commitments", label: "Commitment Inbox", icon: "▤" },
  { to: "/drift", label: "Drift Radar", icon: "◉" },
  { to: "/recovery", label: "Recovery Queue", icon: "⟳" },
  { to: "/risk", label: "Risk Center", icon: "⚠" },
  { to: "/actions", label: "Action Queue", icon: "✓" },
  { to: "/accounts", label: "Accounts & Exposure", icon: "◍" },
  { to: "/integrations", label: "Relationship Intel", icon: "⌘" },
];

export default function Layout() {
  return (
    <div className="pl-shell">
      <aside className="pl-sidebar">
        <div className="pl-brand">
          <span className="pl-brand-mark">✓</span>
          <span>
            <span className="pl-brand-name">PromiseLedger</span>
            <br />
            <span className="pl-brand-sub">Commitment Intelligence</span>
          </span>
        </div>
        <nav className="pl-nav">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `pl-nav-link${isActive ? " active" : ""}`}
            >
              <span className="pl-nav-icon">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <ThemeToggle />
      </aside>
      <main className="pl-main">
        {isLocalPreview() && (
          <div className="pl-preview-banner" role="status">
            Local preview · sample data only · Forge and Jira actions unavailable
          </div>
        )}
        <Outlet />
      </main>
    </div>
  );
}
