import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../services/forge-bridge/bridge";
import type { DashboardData } from "../../types";

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [waitingTooLong, setWaitingTooLong] = useState(false);

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      if (active) setWaitingTooLong(true);
    }, 12_000);
    api
      .dashboard()
      .then((result) => {
        if (active) setData(result);
      })
      .catch((e) => {
        if (active) setError(e instanceof Error ? e.message : String(e));
      })
      .finally(() => window.clearTimeout(timer));
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, []);

  if (error) return <div className="pl-error">Failed to load dashboard: {error}</div>;
  if (!data) {
    return (
      <div className="pl-loading">
        Loading…
        {waitingTooLong && (
          <div className="pl-error" role="status" style={{ marginTop: 16, padding: 16 }}>
            <strong>PromiseLedger is still waiting for its Forge resolver.</strong>
            <p>
              For local development, keep <code>npm run ui:dev</code> and{" "}
              <code>npm run tunnel</code> running in separate terminals. Confirm
              the tunnel is using the development environment and this app is
              installed on the Jira site you opened.
            </p>
            <p>
              The dashboard reads Forge-stored data; it does not call Jira. To
              check Jira access, use Commitment Inbox and extract a known issue
              (for example, <code>jira PROJECT-123</code>).
            </p>
            <button className="pl-btn" onClick={() => window.location.reload()}>
              Reload
            </button>
          </div>
        )}
      </div>
    );
  }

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
