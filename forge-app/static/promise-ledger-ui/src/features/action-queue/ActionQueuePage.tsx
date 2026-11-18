import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../services/forge-bridge/bridge";
import type { ActionProposal, Commitment } from "../../types";

const ACTION_COPY: Record<string, { happened: string; why: string; change: string }> = {
  "propose-follow-up": {
    happened: "Delivery work needs recovery",
    why: "Customer deadline is at risk",
    change: "A new Jira task is created and linked to the commitment",
  },
  "prepare-customer-update": {
    happened: "Customer communication is needed",
    why: "Commitment status changed or drift was detected",
    change: "A draft update is prepared for review — nothing is sent",
  },
};

export default function ActionQueuePage() {
  const [pending, setPending] = useState<ActionProposal[]>([]);
  const [approved, setApproved] = useState<ActionProposal[]>([]);
  const [commitments, setCommitments] = useState<Map<string, Commitment>>(new Map());
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    try {
      const [p, a, cs] = await Promise.all([
        api.actionProposals("pending"),
        api.actionProposals("approved"),
        api.listCommitments({}),
      ]);
      setPending(p);
      setApproved(a);
      setCommitments(new Map(cs.map((c) => [c.id, c])));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  useEffect(() => { load(); }, []);

  const act = async (fn: (id: string) => Promise<unknown>, id: string) => {
    try { await fn(id); await load(); }
    catch (e) { setError(e instanceof Error ? e.message : String(e)); }
  };

  return (
    <div className="pl-page">
      <h1>Action Queue</h1>
      <p className="pl-subtitle">
        PromiseKeeper proposals awaiting human approval. Approval and execution are
        separate, audited steps — the agent can never approve its own work.
      </p>
      {error && <div className="pl-error">{error}</div>}

      {pending.length === 0 && <div className="pl-card"><p className="pl-muted">Nothing awaiting approval.</p></div>}

      {pending.map((p) => {
        const c = commitments.get(p.commitmentId);
        const copy = ACTION_COPY[p.actionKey] ?? {
          happened: p.actionKey,
          why: "Commitment requires attention",
          change: "See proposal payload",
        };
        return (
          <div className="pl-card" key={p.id} style={{ marginBottom: 16 }}>
            <div className="pl-page-header">
              <div>
                <h2 style={{ margin: 0 }}>{copy.happened}</h2>
                <p className="pl-muted" style={{ margin: "4px 0 0" }}>
                  {c ? <Link to={`/commitments/${c.id}`}>{c.title}</Link> : <code>{p.commitmentId}</code>}
                  {" · "}proposed by {p.proposedBy} · {new Date(p.createdAt).toLocaleString()}
                </p>
              </div>
              <span className={`pl-badge pl-badge-${p.status}`}>{p.status}</span>
            </div>

            <dl className="pl-dl" style={{ marginTop: 12 }}>
              <dt>Why it matters</dt><dd>{copy.why}</dd>
              <dt>What happens</dt><dd>{copy.change}</dd>
              <dt>Evidence</dt>
              <dd>{c?.sourceRef ? <code>{c.sourceRef}</code> : "see commitment passport"}{c?.dueAt ? ` · due ${new Date(c.dueAt).toLocaleDateString()}` : ""}</dd>
              <dt>Approver</dt><dd>Any authorized workspace user — you</dd>
            </dl>

            {p.payload && Object.keys(p.payload).length > 0 && (
              <pre className="pl-mono" style={{ background: "#f7f8f9", padding: 10, borderRadius: 6, overflowX: "auto" }}>
                {JSON.stringify(p.payload, null, 2)}
              </pre>
            )}

            <div className="pl-actions" style={{ marginTop: 10 }}>
              <button className="pl-btn pl-btn-primary" onClick={() => act(api.approveAction, p.id)}>Approve</button>
              <button className="pl-btn" onClick={() => act(api.rejectAction, p.id)}>Reject</button>
            </div>
          </div>
        );
      })}

      {approved.length > 0 && (
        <>
          <h2>Approved — ready to execute</h2>
          {approved.map((p) => (
            <div className="pl-card" key={p.id} style={{ marginBottom: 12 }}>
              <div className="pl-page-header">
                <div>
                  <code>{p.actionKey}</code> on <code>{p.commitmentId}</code>
                  <div className="pl-muted">approved by {p.decidedBy} · {p.decidedAt ? new Date(p.decidedAt).toLocaleString() : ""}</div>
                </div>
                <button className="pl-btn pl-btn-primary pl-btn-small" onClick={() => act(api.executeAction, p.id)}>Execute</button>
              </div>
            </div>
          ))}
        </>
      )}
    </div>
  );
}
