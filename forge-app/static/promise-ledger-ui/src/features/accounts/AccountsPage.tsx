import { useEffect, useState } from "react";
import { api, call } from "../../services/forge-bridge/bridge";
import { RESOLVER_KEYS } from "../../services/forge-bridge/keys";
import type { AccountExposure } from "../../types";

interface Account {
  id: string;
  name: string;
  domain?: string;
  tier: string;
}

export default function AccountsPage() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [exposure, setExposure] = useState<AccountExposure[]>([]);
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);

  const load = () =>
    call<Account[]>(RESOLVER_KEYS.accountOverview, { accountId: "" }).catch(() => [] as Account[]);

  useEffect(() => {
    // Accounts list comes from account overview queries per commitment;
    // upsert creates/updates. Load via commitments' accountIds for now.
    api.accountExposure().then(setExposure).catch(() => {});
    api.listCommitments({}).then((cs) => {
      const ids = [...new Set(cs.map((c) => c.accountId).filter(Boolean))] as string[];
      Promise.all(ids.map((id) => call<{ account: Account | null }>(RESOLVER_KEYS.accountOverview, { accountId: id }).catch(() => null)))
        .then((results) => setAccounts(results.map((r) => r?.account).filter(Boolean) as Account[]));
    }).catch((e) => setError(e instanceof Error ? e.message : String(e)));
    void load;
  }, []);

  const upsert = async () => {
    if (!name.trim()) return;
    try {
      await call(RESOLVER_KEYS.accountUpsert, { account: { name: name.trim(), tier: "standard" } });
      setName("");
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  return (
    <div className="pl-page">
      <h1>Accounts</h1>
      <p className="pl-subtitle">Customer and business accounts behind your commitments.</p>
      {error && <div className="pl-error">{error}</div>}

      <div className="pl-card pl-form">
        <input className="pl-input" placeholder="New account name" value={name} onChange={(e) => setName(e.target.value)} />
        <button className="pl-btn pl-btn-primary" onClick={upsert}>Add account</button>
      </div>

      {exposure.length > 0 && (
        <div className="pl-card" style={{ marginBottom: 16 }}>
          <h2>Account Exposure Map</h2>
          <p className="pl-muted">Which customers are most exposed to delivery risk — computed only from recorded commitments and risk snapshots.</p>
          <table className="pl-table">
            <thead><tr><th>Account</th><th>Tier</th><th>Active</th><th>At risk</th><th>Overdue</th><th>Exposure</th></tr></thead>
            <tbody>
              {exposure.map((e) => (
                <tr key={e.accountId}>
                  <td>{e.accountName ?? e.accountId}</td>
                  <td>{e.tier ?? "—"}</td>
                  <td>{e.activeCommitments}</td>
                  <td>{e.atRiskCommitments}</td>
                  <td>{e.overdueCommitments}</td>
                  <td><strong>{e.exposureScore}</strong></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="pl-card">
        <table className="pl-table">
          <thead><tr><th>Name</th><th>Domain</th><th>Tier</th></tr></thead>
          <tbody>
            {accounts.map((a) => (
              <tr key={a.id}><td>{a.name}</td><td>{a.domain ?? "—"}</td><td>{a.tier}</td></tr>
            ))}
            {accounts.length === 0 && <tr><td colSpan={3} className="pl-muted">No accounts yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
