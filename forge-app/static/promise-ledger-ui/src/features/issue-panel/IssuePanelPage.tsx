import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../services/forge-bridge/bridge";
import { getForgeContext } from "../../services/forge-bridge/bridge";

interface PanelCommitment {
  id: string;
  title: string;
  status: string;
  dueAt?: string;
  risk: string | null;
}

/** Jira issue panel: "which customer commitments depend on this issue?" */
export default function IssuePanelPage() {
  const [issueKey, setIssueKey] = useState<string | null>(null);
  const [items, setItems] = useState<PanelCommitment[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const ctx = await getForgeContext();
        const key =
          (ctx as { extension?: { issue?: { key?: string } } })?.extension?.issue?.key ??
          new URLSearchParams(window.location.hash.split("?")[1] ?? "").get("issue") ??
          "";
        setIssueKey(key || null);
        if (key) {
          const res = await api.issuePanel(key);
          setItems(res.commitments);
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
      }
    })();
  }, []);

  if (error) return <div className="pl-error">{error}</div>;

  return (
    <div className="pl-page">
      <h1>PromiseLedger</h1>
      <p className="pl-subtitle">
        {issueKey ? <>Customer commitments linked to <code>{issueKey}</code></> : "Open from a Jira issue to see linked commitments."}
      </p>
      {issueKey && items.length === 0 && (
        <div className="pl-card"><p className="pl-muted">No customer commitments depend on this issue.</p></div>
      )}
      {items.map((c) => (
        <div className="pl-card" key={c.id} style={{ marginBottom: 12 }}>
          <div className="pl-page-header">
            <div>
              <Link to={`/commitments/${c.id}`}><strong>{c.title}</strong></Link>
              <div className="pl-muted">{c.status}{c.dueAt ? ` · due ${new Date(c.dueAt).toLocaleDateString()}` : ""}</div>
            </div>
            {c.risk && <span className={`pl-risk pl-risk-${c.risk}`}>{c.risk}</span>}
          </div>
        </div>
      ))}
    </div>
  );
}
