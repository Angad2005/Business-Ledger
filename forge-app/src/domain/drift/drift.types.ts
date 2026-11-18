export type DriftKind =
  | "deadline_deviation"   // current estimated delivery != customer deadline
  | "scope_change"         // promise title/scope materially changed
  | "owner_change"         // responsible owner changed or was removed
  | "blocker"              // linked work blocked
  | "decision_change"      // newer evidence contradicts the baseline
  | "evidence_stale";      // supporting evidence is outdated

export type DriftSeverity = "info" | "warning" | "critical";

export interface DriftEvent {
  id: string;
  commitmentId: string;
  baselineId?: string;
  kind: DriftKind;
  severity: DriftSeverity;
  /** One-line business-readable summary. */
  summary: string;
  /** Structured detail for the UI/agent (e.g. promised vs actual dates). */
  details: Record<string, unknown>;
  /** Related entity refs: jira keys, evidence ids, work ids. */
  refs: string[];
  detectedAt: string;
  resolvedAt?: string;
  resolvedBy?: string;
}
