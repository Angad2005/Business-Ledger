import type { CommitmentRepository } from "../../ports/commitment.repository";
import type { AccountRepository } from "../../ports/account.repository";
import type { RiskSnapshotRepository } from "../../ports/risk.repository";
import { computeExposureScore } from "../../domain/accounts/account-exposure";
import type { AccountExposure } from "../../domain/accounts/account-exposure";

export interface ExposureDeps {
  commitments: CommitmentRepository;
  accounts: AccountRepository;
  riskSnapshots: RiskSnapshotRepository;
}

/** Account Exposure Map — which customers are most exposed to delivery risk. */
export async function getAccountExposure(deps: ExposureDeps): Promise<AccountExposure[]> {
  const [commitments, accounts] = await Promise.all([
    deps.commitments.listAll(500),
    deps.accounts.list(),
  ]);
  const accountById = new Map(accounts.map((a) => [a.id, a]));

  const byAccount = new Map<string, typeof commitments>();
  for (const c of commitments) {
    if (!c.accountId || ["fulfilled", "cancelled", "candidate", "draft"].includes(c.status)) continue;
    const list = byAccount.get(c.accountId) ?? [];
    list.push(c);
    byAccount.set(c.accountId, list);
  }

  const exposures: AccountExposure[] = [];
  for (const [accountId, items] of byAccount) {
    const riskMap = await deps.riskSnapshots.latestForMany(items.map((c) => c.id));
    const bad = items.filter((c) => {
      const lvl = riskMap.get(c.id)?.level;
      return lvl === "at_risk" || lvl === "overdue";
    });
    const overdue = items.filter((c) => {
      const lvl = riskMap.get(c.id)?.level;
      return lvl === "overdue" || (c.dueAt && new Date(c.dueAt) < new Date());
    });
    const account = accountById.get(accountId);
    exposures.push({
      accountId,
      accountName: account?.name,
      tier: account?.tier,
      activeCommitments: items.length,
      atRiskCommitments: bad.length,
      overdueCommitments: overdue.length,
      exposureScore: computeExposureScore(items.length, bad.length, account?.tier),
      topRisks: bad.slice(0, 5).map((c) => ({
        commitmentId: c.id,
        title: c.title,
        level: riskMap.get(c.id)?.level ?? "watch",
        dueAt: c.dueAt,
      })),
    });
  }
  return exposures.sort((a, b) => b.exposureScore - a.exposureScore);
}
