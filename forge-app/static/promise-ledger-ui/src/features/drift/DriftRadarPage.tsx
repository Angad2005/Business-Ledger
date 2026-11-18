import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../services/forge-bridge/bridge";
import type { DriftEvent } from "../../types";

type RadarRow = DriftEvent & { commitmentTitle?: string; dueAt?: string; accountId?: string };

const SEV_ORDER = { critical: 0, warning: 1, info: 2 } as const;

export default function DriftRadarPage() {
  const [rows, setRows] = useState<RadarRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [running, setRunning] = useState<string | null>(null);

  const load = () =>
    api.driftRadar().then((r) => setRows([...r].sort((a, b) => SEV_ORDER[a.severity] - SEV_ORDER[b.severity]))).catch((e) => setError(e instanceof Error ? e.message : String(e)));

  useEffect(() => { load(); }, []);

  const detect = async (commitmentId: string) => {
    setRunning(commitmentId);
    try {
      await api.detectDrift(commitmentId);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setRunning(null);
    }
  };

  return (
    <div className="pl-page">
      <h1>Promise Drift Radar</h1>
      <p className="pl-subtitle">
        Material drift between the original customer promise and what the organization is actually doing.
      </p>
      {error && <div className="pl-error">{error}</div>}

      <div className="pl-card">
        <table className="pl-table">
          <thead>
            <tr><th>Severity</th><th>Drift</th><th>Commitment</th><th>Customer deadline</th><th>Detected</th><th></th></tr>
          </thead>
          <tbody>
            {rows.map((d) => (
              <tr key={d.id} className={`pl-drift-${d.severity}`}>
                <td><span className={`pl-sev pl-sev-${d.severity === "info" ? "medium" : d.severity === "critical" ? "high" : "medium"}`}>{d.severity}</span></td>
                <td>
                  <div><code>{d.kind}</code></div>
                  <div className="pl-muted">{d.summary}</div>
                </td>
                <td><Link to={`/commitments/${d.commitmentId}`}>{d.commitmentTitle ?? d.commitmentId}</Link></td>
                <td>{d.dueAt ? new Date(d.dueAt).toLocaleDateString() : "—"}</td>
                <td>{new Date(d.detectedAt).toLocaleString()}</td>
                <td>
                  <button className="pl-btn pl-btn-small" disabled={running === d.commitmentId} onClick={() => detect(d.commitmentId)}>
                    {running === d.commitmentId ? "Scanning…" : "Re-scan"}
                  </button>
                </td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={6} className="pl-muted">No open drift detected. Run detection from a Promise Passport.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
