import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../services/forge-bridge/bridge";
import type { DashboardData } from "../../types";

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .dashboard()
      .then(setData)
      .catch((e) => setError(e instanceof Error ? e.message : String(e)));
  }, []);

  if (error) return <div className="pl-error">Failed to load dashboard: {error}</div>;
  if (!data) return <div className="pl-loading">Loading…</div>;

  const k = data.kpis;
  return (
    <div className="pl-page">
      <div className="pl-page-header">
        <div>
          <h1>Overview</h1>
          <p className="pl-subtitle">What needs your attention today.</p>
        </div>
        <button
          className="pl-btn"
          onClick={async () => {
            try { await api.seedDemo(); window.location.reload(); }
            catch (e) { setError(e instanceof Error ? e.message : String(e)); }
          }}
        >
          Seed demo data
        </button>
      </div>

      <div className="pl-kpis">
        <Kpi label="Total commitments" value={k.total} />
        <Kpi label="Active" value={k.active} />
        <Kpi label="Candidates to review" value={k.candidates} tone="warn" />
        <Kpi label="At risk" value={k.atRisk} tone="danger" />
        <Kpi label="Overdue" value={k.overdue} tone="danger" />
        <Kpi label="Pending actions" value={k.pendingActions} tone="warn" />
      </div>

      <div className="pl-grid-2">
        <section className="pl-card">
          <h2>At-risk commitments</h2>
          {data.atRiskCommitments.length === 0 && <p className="pl-muted">Nothing at risk right now.</p>}
          <ul className="pl-list">
            {data.atRiskCommitments.map((c) => (
              <li key={c.id}>
                <Link to={`/commitments/${c.id}`}>{c.title}</Link>
                <span className={`pl-risk pl-risk-${c.risk}`}>{c.risk}</span>
                {c.dueAt && <span className="pl-muted"> due {new Date(c.dueAt).toLocaleDateString()}</span>}
              </li>
            ))}
          </ul>
        </section>

        <section className="pl-card">
          <h2>Upcoming deadlines</h2>
          {data.upcomingDeadlines.length === 0 && <p className="pl-muted">No upcoming deadlines.</p>}
          <ul className="pl-list">
            {data.upcomingDeadlines.map((c) => (
              <li key={c.id}>
                <Link to={`/commitments/${c.id}`}>{c.title}</Link>
                <span className="pl-muted"> {c.dueAt ? new Date(c.dueAt).toLocaleDateString() : "—"}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

function Kpi({ label, value, tone }: { label: string; value: number; tone?: "warn" | "danger" }) {
  return (
    <div className={`pl-kpi${tone ? ` pl-kpi-${tone}` : ""}`}>
      <div className="pl-kpi-value">{value}</div>
      <div className="pl-kpi-label">{label}</div>
    </div>
  );
}
