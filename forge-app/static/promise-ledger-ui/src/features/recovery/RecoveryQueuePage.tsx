import { useEffect, useState } from "react";
import { api } from "../../services/forge-bridge/bridge";
import type { RecoveryPlan } from "../../types";

export default function RecoveryQueuePage() {
  const [plans, setPlans] = useState<RecoveryPlan[]>([]);
  const [error, setError] = useState<string | null>(null);

  const load = () =>
    api.recoveryPlans().then(setPlans).catch((e) => setError(e instanceof Error ? e.message : String(e)));

  useEffect(() => { load(); }, []);

  const decide = async (planId: string, approve: boolean) => {
    try {
      await api.decideRecoveryPlan(planId, approve);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  return (
    <div className="pl-page">
      <h1>Recovery Queue</h1>
      <p className="pl-subtitle">
        PromiseKeeper recovery plans awaiting approval. Approving materializes
        action proposals (Jira tasks, customer-update drafts) — each still
        requires its own approval before execution.
      </p>
      {error && <div className="pl-error">{error}</div>}

      {plans.length === 0 && <div className="pl-card"><p className="pl-muted">No recovery plans pending.</p></div>}

      {plans.map((p) => (
        <div className="pl-card" key={p.id} style={{ marginBottom: 16 }}>
          <div className="pl-page-header">
            <div>
              <h2 style={{ margin: 0 }}>{p.summary}</h2>
              <p className="pl-muted" style={{ margin: "4px 0 0" }}>
                Plan <code>{p.id}</code> · commitment <code>{p.commitmentId}</code> · by {p.createdBy} · {new Date(p.createdAt).toLocaleString()}
              </p>
            </div>
            <span className={`pl-badge pl-badge-${p.status}`}>{p.status}</span>
          </div>

          <h3>Recovery steps</h3>
          <table className="pl-table">
            <thead><tr><th>#</th><th>Step</th><th>Kind</th><th>Status</th></tr></thead>
            <tbody>
              {p.steps.map((s, i) => (
                <tr key={s.id}>
                  <td>{i + 1}</td>
                  <td>{s.title}<div className="pl-muted">{s.description}</div></td>
                  <td><code>{s.kind}</code></td>
                  <td><span className={`pl-badge pl-badge-${s.status}`}>{s.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>

          {p.status === "pending_approval" && (
            <div className="pl-actions" style={{ marginTop: 12 }}>
              <button className="pl-btn pl-btn-primary" onClick={() => decide(p.id, true)}>Approve plan</button>
              <button className="pl-btn" onClick={() => decide(p.id, false)}>Reject</button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
