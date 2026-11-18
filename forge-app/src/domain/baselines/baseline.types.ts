/**
 * CommitmentBaseline — the immutable snapshot of the ORIGINAL customer promise.
 * Drift detection compares live organizational reality against this baseline.
 */
export interface CommitmentBaseline {
  id: string;
  commitmentId: string;
  /** What was promised (title at capture time). */
  promisedTitle: string;
  promisedDescription?: string;
  /** Customer-facing deadline at promise time. */
  customerDeadline?: string;
  /** Scope summary at promise time. */
  scopeSummary?: string;
  promisedBy?: string;
  ownerAccountId?: string;
  /** Source evidence pointer (jira:KEY / confluence:ID). */
  sourceRef?: string;
  sourceUrl?: string;
  /** Baseline version — increments when intentionally re-baselined. */
  version: number;
  capturedAt: string;
  capturedBy: string;
}
