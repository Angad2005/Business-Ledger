import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../services/forge-bridge/bridge";
import type { Commitment, RiskAssessment, RiskLevel } from "../../types";

const LEVELS: RiskLevel[] = ["overdue", "at_risk", "watch", "clear"];

export default function RiskCenterPage() {
  const [commitments, setCommitments] = useState<Commitment[]>([]);
  const [risks, setRisks] = useState<Record<string, RiskAssessment | null>>({});
  const [filter, setFilter] = useState<RiskLevel | "all">("all");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const items = await api.listCommitments({});
        const active = items.filter((c) => !["fulfilled", "cancelled"].includes(c.status));
        setCommitments(active);
        const entries = await Promise.all(
          active.map(async (c) => [c.id, await api.explainRisk(c.id).catch(() => null)] as const)
        );
        setRisks(Object.fromEntries(entries));
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
      }
    })();
  }, []);

  const rows = commitments
    .map((c) => ({ commitment: c, risk: risks[c.id] ?? null }))
    .filter(({ risk }) => filter === "all" || risk?.level === filter)
    .sort((a, b) => LEVELS.indexOf(a.risk?.level ?? "clear") - LEVELS.indexOf(b.risk?.level ?? "clear"));

  return (
    <div className="pl-page">
      <h1>Risk Center</h1>
      <p className="pl-subtitle">Explainable, deterministic risk assessment (rules engine — no black box).</p>
      {error && <div className="pl-error">{error}</div>}

      <div className="pl-filters">
        {["all", ...LEVELS].map((l) => (
          <button key={l} className={`pl-chip${filter === l ? " active" : ""}`} onClick={() => setFilter(l as never)}>
            {l.replace("_", " ")}
          </button>
        ))}
      </div>

      <div className="pl-card">
        <table className="pl-table">
          <thead>
            <tr><th>Commitment</th><th>Risk</th><th>Reasons</th><th>Due</th><th></th></tr>
          </thead>
          <tbody>
            {rows.map(({ commitment: c, risk }) => (
              <tr key={c.id}>
                <td><Link to={`/commitments/${c.id}`}>{c.title}</Link></td>
                <td>{risk ? <span className={`pl-risk pl-risk-${risk.level}`}>{risk.level}</span> : <span className="pl-muted">unevaluated</span>}</td>
                <td>
                  {risk?.reasons.slice(0, 3).map((r) => (
                    <div key={r.code} className="pl-reason"><code>{r.code}</code> {r.summary ?? r.description}</div>
                  ))}
                </td>
                <td>{c.dueAt ? new Date(c.dueAt).toLocaleDateString() : "—"}</td>
                <td><Link className="pl-btn pl-btn-small" to={`/commitments/${c.id}`}>Passport</Link></td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={5} className="pl-muted">No commitments in this risk band.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
