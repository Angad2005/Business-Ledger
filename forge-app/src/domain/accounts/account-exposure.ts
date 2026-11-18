/**
 * Account exposure — transparent business-impact view per account.
 * Computed only from recorded data (commitments, risk snapshots, tiers).
 * No invented revenue/churn claims.
 */
export interface AccountExposure {
  accountId: string;
  accountName?: string;
  tier?: string;
  activeCommitments: number;
  atRiskCommitments: number;
  overdueCommitments: number;
  /** 0–100 heuristic: share of active commitments that are at_risk/overdue,
   *  weighted by account tier. Documented, deterministic, explainable. */
  exposureScore: number;
  topRisks: { commitmentId: string; title: string; level: string; dueAt?: string }[];
}

const TIER_WEIGHT: Record<string, number> = {
  strategic: 1.5,
  key: 1.2,
  standard: 1.0,
};

export function computeExposureScore(
  active: number,
  bad: number,
  tier?: string
): number {
  if (active === 0) return 0;
  const ratio = bad / active;
  const weight = TIER_WEIGHT[tier ?? "standard"] ?? 1.0;
  return Math.min(100, Math.round(ratio * weight * 100));
}
