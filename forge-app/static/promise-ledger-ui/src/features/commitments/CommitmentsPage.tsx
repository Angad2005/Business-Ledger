import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../services/forge-bridge/bridge";
import type { Commitment } from "../../types";

const STATUS_FILTERS = ["all", "candidate", "draft", "active", "fulfilled", "cancelled"];

export default function CommitmentsPage() {
  const [items, setItems] = useState<Commitment[]>([]);
  const [filter, setFilter] = useState("all");
  const [showCreate, setShowCreate] = useState(false);
  const [extractRef, setExtractRef] = useState("");
  const [error, setError] = useState<string | null>(null);

  const load = () => {
    api
      .listCommitments(filter === "all" ? {} : { status: filter })
      .then(setItems)
      .catch((e) => setError(e instanceof Error ? e.message : String(e)));
  };

  useEffect(load, [filter]);

  const extract = async () => {
    const m = extractRef.match(/^(jira|confluence)[:/ ]+(.+)$/i);
    if (!m) {
      setError("Use format: jira ONB-142 or confluence 12345");
      return;
    }
    try {
      const created = await api.extractCandidates({
        kind: m[1].toLowerCase() as "jira" | "confluence",
        id: m[2].trim(),
      });
      setError(created.length ? null : "No promise candidates found in that source.");
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  return (
    <div className="pl-page">
      <div className="pl-page-header">
        <div>
          <h1>Commitments</h1>
          <p className="pl-subtitle">Commitment Inbox — candidates, drafts and active promises.</p>
        </div>
        <div className="pl-actions">
          <input
            className="pl-input"
            placeholder="Extract: jira ONB-142"
            value={extractRef}
            onChange={(e) => setExtractRef(e.target.value)}
          />
          <button className="pl-btn" onClick={extract}>Extract</button>
          <button className="pl-btn pl-btn-primary" onClick={() => setShowCreate((s) => !s)}>
            {showCreate ? "Close" : "New commitment"}
          </button>
        </div>
      </div>

      {error && <div className="pl-error">{error}</div>}

      {showCreate && <CreateForm onDone={() => { setShowCreate(false); load(); }} />}

      <div className="pl-filters">
        {STATUS_FILTERS.map((s) => (
          <button
            key={s}
            className={`pl-chip${filter === s ? " active" : ""}`}
            onClick={() => setFilter(s)}
          >
            {s}
          </button>
        ))}
      </div>

      <div className="pl-card">
        <table className="pl-table">
          <thead>
            <tr><th>Title</th><th>Account</th><th>Status</th><th>Risk</th><th>Due</th><th>Source</th></tr>
          </thead>
          <tbody>
            {items.map((c) => (
              <tr key={c.id}>
                <td><Link to={`/commitments/${c.id}`}>{c.title}</Link></td>
                <td>{c.accountId ?? "—"}</td>
                <td><StatusBadge status={c.status} /></td>
                <td><RiskBadge level={undefined} /></td>
                <td>{c.dueAt ? new Date(c.dueAt).toLocaleDateString() : "—"}</td>
                <td>{c.sourceRef ?? "—"}</td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr><td colSpan={6} className="pl-muted">No commitments match this filter.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function CreateForm({ onDone }: { onDone: () => void }) {
  const [title, setTitle] = useState("");
  const [accountId, setAccountId] = useState("");
  const [dueAt, setDueAt] = useState("");
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    try {
      await api.createCommitment({
        title,
        accountId: accountId || undefined,
        dueAt: dueAt || undefined,
      });
      onDone();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  return (
    <div className="pl-card pl-form">
      <h3>New commitment (enters as candidate)</h3>
      {error && <div className="pl-error">{error}</div>}
      <input className="pl-input" placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
      <input className="pl-input" placeholder="Account ID (optional)" value={accountId} onChange={(e) => setAccountId(e.target.value)} />
      <input className="pl-input" type="date" value={dueAt} onChange={(e) => setDueAt(e.target.value)} />
      <button className="pl-btn pl-btn-primary" onClick={submit} disabled={!title.trim()}>Create candidate</button>
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  return <span className={`pl-badge pl-badge-${status}`}>{status}</span>;
}

export function RiskBadge({ level }: { level?: string }) {
  if (!level) return <span className="pl-muted">—</span>;
  return <span className={`pl-risk pl-risk-${level}`}>{level}</span>;
}
