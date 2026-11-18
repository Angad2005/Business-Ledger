import { useState } from "react";
import { api } from "../../services/forge-bridge/bridge";
import type { GraphRelationship } from "../../types";

export default function IntegrationsPage() {
  const [kind, setKind] = useState<"issue" | "page">("issue");
  const [refId, setRefId] = useState("");
  const [rels, setRels] = useState<GraphRelationship[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const query = async () => {
    if (!refId.trim()) return;
    try {
      setRels(await api.graphRelations(kind, refId.trim()));
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  return (
    <div className="pl-page">
      <h1>Integrations</h1>
      <p className="pl-subtitle">Teamwork Graph relationship explorer — read-only organizational intelligence.</p>
      {error && <div className="pl-error">{error}</div>}

      <div className="pl-card pl-form">
        <select className="pl-input" value={kind} onChange={(e) => setKind(e.target.value as never)}>
          <option value="issue">Jira issue</option>
          <option value="page">Confluence page</option>
        </select>
        <input className="pl-input" placeholder={kind === "issue" ? "e.g. ONB-142" : "e.g. 123456789"} value={refId} onChange={(e) => setRefId(e.target.value)} />
        <button className="pl-btn pl-btn-primary" onClick={query}>Query graph</button>
      </div>

      {rels && (
        <div className="pl-card">
          <h2>Relationships ({rels.length})</h2>
          {rels.length === 0 && <p className="pl-muted">No relationships returned.</p>}
          <table className="pl-table">
            <thead><tr><th>From</th><th>Relationship</th><th>To</th></tr></thead>
            <tbody>
              {rels.map((r, i) => (
                <tr key={i}>
                  <td>{r.sourceType}:{r.sourceId}</td>
                  <td>{r.relationship}</td>
                  <td>{r.targetType}:{r.targetId}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
