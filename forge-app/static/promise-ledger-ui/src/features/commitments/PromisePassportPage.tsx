import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "../../services/forge-bridge/bridge";
import type { Passport } from "../../types";
import { StatusBadge } from "./CommitmentsPage";

const NEXT_STATUS: Record<string, string[]> = {
  candidate: ["draft", "cancelled"],
  draft: ["active", "cancelled"],
  active: ["fulfilled", "cancelled"],
  fulfilled: [],
  cancelled: ["candidate"],
};

export default function PromisePassportPage() {
  const { id } = useParams<{ id: string }>();
  const [passport, setPassport] = useState<Passport | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = () => {
    if (!id) return;
    api
      .getPassport(id)
      .then(setPassport)
      .catch((e) => setError(e instanceof Error ? e.message : String(e)));
  };

  useEffect(load, [id]);

  if (error) return <div className="pl-error">{error}</div>;
  if (!passport) return <div className="pl-loading">Loading Promise Passport…</div>;

  const { commitment: c, evidence, relatedWork, risk, auditTrail, actions, baseline, driftEvents = [], recoveryPlan } = passport;

  const transition = async (status: string) => {
    try {
      await api.setStatus(c.id, status);
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  const reevaluate = async () => {
    await api.evaluateRisk(c.id);
    load();
  };

  const runDrift = async () => {
    await api.detectDrift(c.id);
    load();
  };

  const genPlan = async () => {
    await api.generateRecoveryPlan(c.id);
    load();
  };

  return (
    <div className="pl-page">
      <Link to="/commitments" className="pl-muted">← All commitments</Link>
      <div className="pl-page-header">
        <div>
          <h1>{c.title}</h1>
          <p className="pl-subtitle">
            <StatusBadge status={c.status} />{" "}
            {risk && <span className={`pl-risk pl-risk-${risk.level}`}>{risk.level}</span>}
          </p>
        </div>
        <div className="pl-actions">
          {(NEXT_STATUS[c.status] ?? []).map((s) => (
            <button key={s} className="pl-btn" onClick={() => transition(s)}>Mark {s}</button>
          ))}
          <button className="pl-btn" onClick={reevaluate}>Re-evaluate risk</button>
          <button className="pl-btn" onClick={runDrift}>Run drift scan</button>
          <button className="pl-btn pl-btn-primary" onClick={genPlan}>Generate recovery plan</button>
        </div>
      </div>

      {error && <div className="pl-error">{error}</div>}

      {baseline && (
        <section className="pl-card">
          <h2>Original promise (baseline v{baseline.version})</h2>
          <dl className="pl-dl">
            <dt>Promised</dt><dd>{baseline.promisedTitle}</dd>
            <dt>Customer deadline</dt><dd>{baseline.customerDeadline ? new Date(baseline.customerDeadline).toLocaleDateString() : "—"}</dd>
            <dt>Scope</dt><dd>{baseline.scopeSummary ?? "—"}</dd>
            <dt>Source</dt>
            <dd>{baseline.sourceUrl ? <a href={baseline.sourceUrl} target="_blank" rel="noreferrer">{baseline.sourceRef ?? "link"}</a> : (baseline.sourceRef ?? "—")}</dd>
            <dt>Captured</dt><dd>{new Date(baseline.capturedAt).toLocaleString()} by {baseline.capturedBy}</dd>
          </dl>
        </section>
      )}

      <div className="pl-grid-2">
        <section className="pl-card">
          <h2>Promise Drift ({driftEvents.filter((d) => !d.resolvedAt).length} open)</h2>
          {driftEvents.length === 0 && <p className="pl-muted">No drift signals. Run a drift scan.</p>}
          <ul className="pl-list">
            {driftEvents.map((d) => (
              <li key={d.id}>
                <span className={`pl-sev pl-sev-${d.severity === "critical" ? "high" : "medium"}`}>{d.severity}</span>{" "}
                <code>{d.kind}</code>{" "}
                {d.summary}{" "}
                {d.resolvedAt && <span className="pl-badge pl-badge-fulfilled">resolved</span>}
              </li>
            ))}
          </ul>
        </section>

        <section className="pl-card">
          <h2>Recovery plan</h2>
          {!recoveryPlan && <p className="pl-muted">No recovery plan yet — generate one above.</p>}
          {recoveryPlan && (
            <>
              <p><span className={`pl-badge pl-badge-${recoveryPlan.status}`}>{recoveryPlan.status}</span> {recoveryPlan.summary}</p>
              <ol className="pl-list">
                {recoveryPlan.steps.map((s) => (
                  <li key={s.id}><code>{s.kind}</code> {s.title} <span className="pl-muted">({s.status})</span></li>
                ))}
              </ol>
            </>
          )}
        </section>
      </div>

      <div className="pl-grid-2">
        <section className="pl-card">
          <h2>Commitment</h2>
          <dl className="pl-dl">
            <dt>Account</dt><dd>{c.accountId ?? "—"}</dd>
            <dt>Owner</dt><dd>{c.ownerAccountId ?? "—"}</dd>
            <dt>Promised by</dt><dd>{c.promisedBy ?? "—"}</dd>
            <dt>Due</dt><dd>{c.dueAt ? new Date(c.dueAt).toLocaleString() : "—"}</dd>
            <dt>Source</dt>
            <dd>{c.sourceUrl ? <a href={c.sourceUrl} target="_blank" rel="noreferrer">{c.sourceRef ?? "link"}</a> : (c.sourceRef ?? "—")}</dd>
            <dt>Description</dt><dd>{c.description || "—"}</dd>
          </dl>
        </section>

        <section className="pl-card">
          <h2>Risk assessment</h2>
          {!risk && <p className="pl-muted">No risk snapshot yet — run “Re-evaluate risk”.</p>}
          {risk && (
            <>
              <p><strong>{risk.level}</strong> <span className="pl-muted">engine v{risk.engineVersion} · {new Date(risk.evaluatedAt).toLocaleString()}</span></p>
              <ul className="pl-list">
                {risk.reasons.map((r) => (
                  <li key={r.code}>
                    <code>{r.code}</code> {r.summary ?? r.description}{" "}
                    <span className={`pl-sev pl-sev-${r.severity}`}>{r.severity}</span>
                  </li>
                ))}
                {risk.reasons.length === 0 && <li className="pl-muted">No risk signals.</li>}
              </ul>
            </>
          )}
        </section>
      </div>

      <div className="pl-grid-2">
        <section className="pl-card">
          <h2>Evidence ({evidence.length})</h2>
          {evidence.length === 0 && <p className="pl-muted">No evidence attached.</p>}
          <ul className="pl-list">
            {evidence.map((e) => (
              <li key={e.id}>
                <span className="pl-badge">{e.source}</span> {e.evidenceType}{" "}
                <span className={`pl-badge pl-badge-${e.verificationStatus}`}>{e.verificationStatus}</span>
                {e.sourceUrl && <> — <a href={e.sourceUrl} target="_blank" rel="noreferrer">{e.sourceId}</a></>}
                {e.excerpt && <div className="pl-muted pl-excerpt">“{e.excerpt}”</div>}
              </li>
            ))}
          </ul>
        </section>

        <section className="pl-card">
          <h2>Related work ({relatedWork.length})</h2>
          {relatedWork.length === 0 && <p className="pl-muted">No linked Jira/Confluence work.</p>}
          <ul className="pl-list">
            {relatedWork.map((w) => (
              <li key={w.id}>
                <a href={w.url} target="_blank" rel="noreferrer">{w.sourceId}</a> {w.title}{" "}
                <span className="pl-muted">{w.status}{w.isBlocked ? " · blocked" : ""}{w.dueAt ? ` · due ${new Date(w.dueAt).toLocaleDateString()}` : ""}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="pl-grid-2">
        <section className="pl-card">
          <h2>Action proposals ({actions.length})</h2>
          {actions.length === 0 && <p className="pl-muted">No proposals for this commitment.</p>}
          <ul className="pl-list">
            {actions.map((a) => (
              <li key={a.id}>
                <code>{a.actionKey}</code> <span className={`pl-badge pl-badge-${a.status}`}>{a.status}</span>{" "}
                <span className="pl-muted">by {a.proposedBy}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="pl-card">
          <h2>Audit history</h2>
          <div className="pl-timeline">
            {auditTrail.map((a) => (
              <div className="pl-timeline-item" key={a.id}>
                <div className="pl-tl-action"><code>{a.action}</code></div>
                <div className="pl-tl-meta">{a.actorAccountId} · {new Date(a.createdAt).toLocaleString()}</div>
              </div>
            ))}
            {auditTrail.length === 0 && <p className="pl-muted">No audit events.</p>}
          </div>
        </section>
      </div>
    </div>
  );
}
