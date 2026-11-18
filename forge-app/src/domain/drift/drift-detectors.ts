import type { Commitment } from "../commitments/commitment.types";
import type { Evidence } from "../evidence/evidence.types";
import type { RelatedWork } from "../related-work/related-work.types";
import type { CommitmentBaseline } from "../baselines/baseline.types";
import type { DriftEvent, DriftKind, DriftSeverity } from "./drift.types";

export interface DriftContext {
  commitment: Commitment;
  baseline: CommitmentBaseline | null;
  evidence: Evidence[];
  relatedWork: RelatedWork[];
  now?: Date;
}

export type DriftDetector = (ctx: DriftContext) => DriftEvent | null;

const DAY_MS = 24 * 60 * 60 * 1000;
const STALE_DAYS = 30;

function id(prefix: string) {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function daysBetween(a: Date, b: Date) {
  return Math.round((a.getTime() - b.getTime()) / DAY_MS);
}

/** Deadline deviation: any linked work estimates delivery past the customer deadline. */
export const detectDeadlineDeviation: DriftDetector = ({ commitment, relatedWork, now = new Date() }) => {
  const promised = commitment.dueAt ? new Date(commitment.dueAt) : null;
  if (!promised || Number.isNaN(promised.getTime())) return null;
  if (["fulfilled", "cancelled"].includes(commitment.status)) return null;

  const late = relatedWork.filter((w) => {
    if (!w.dueAt) return false;
    const d = new Date(w.dueAt);
    return !Number.isNaN(d.getTime()) && d.getTime() > promised.getTime();
  });
  if (late.length === 0) return null;

  const worst = late.reduce((a, b) => (new Date(a.dueAt!) > new Date(b.dueAt!) ? a : b));
  const deviationDays = daysBetween(new Date(worst.dueAt!), promised);
  return {
    id: id("drift"),
    commitmentId: commitment.id,
    kind: "deadline_deviation",
    severity: deviationDays > 7 ? "critical" : "warning",
    summary: `Estimated delivery is ${deviationDays} day(s) later than the customer deadline (${worst.sourceId} due ${worst.dueAt}).`,
    details: {
      promisedDeadline: commitment.dueAt,
      estimatedDelivery: worst.dueAt,
      deviationDays,
      workItem: worst.sourceId,
    },
    refs: late.map((w) => w.sourceId),
    detectedAt: now.toISOString(),
  };
};

/** Blocker: linked work is blocked. */
export const detectBlocker: DriftDetector = ({ commitment, relatedWork, now = new Date() }) => {
  if (["fulfilled", "cancelled"].includes(commitment.status)) return null;
  const blocked = relatedWork.filter((w) => w.isBlocked);
  if (blocked.length === 0) return null;
  return {
    id: id("drift"),
    commitmentId: commitment.id,
    kind: "blocker",
    severity: "critical",
    summary: `Delivery is blocked on ${blocked.map((b) => b.sourceId).join(", ")}.`,
    details: { blockedItems: blocked.map((b) => ({ key: b.sourceId, status: b.status })) },
    refs: blocked.map((b) => b.sourceId),
    detectedAt: now.toISOString(),
  };
};

/** Owner drift: commitment lost its owner or owner differs from baseline. */
export const detectOwnerChange: DriftDetector = ({ commitment, baseline, now = new Date() }) => {
  if (["fulfilled", "cancelled"].includes(commitment.status)) return null;
  if (!commitment.ownerAccountId) {
    return {
      id: id("drift"),
      commitmentId: commitment.id,
      baselineId: baseline?.id,
      kind: "owner_change",
      severity: "warning",
      summary: "The commitment currently has no responsible owner.",
      details: { currentOwner: null, baselineOwner: baseline?.ownerAccountId ?? null },
      refs: [],
      detectedAt: now.toISOString(),
    };
  }
  if (baseline?.ownerAccountId && baseline.ownerAccountId !== commitment.ownerAccountId) {
    return {
      id: id("drift"),
      commitmentId: commitment.id,
      baselineId: baseline.id,
      kind: "owner_change",
      severity: "info",
      summary: `Ownership changed from ${baseline.ownerAccountId} to ${commitment.ownerAccountId}.`,
      details: { previousOwner: baseline.ownerAccountId, currentOwner: commitment.ownerAccountId },
      refs: [],
      detectedAt: now.toISOString(),
    };
  }
  return null;
};

/** Scope change: title changed materially vs baseline. */
export const detectScopeChange: DriftDetector = ({ commitment, baseline, now = new Date() }) => {
  if (!baseline || ["fulfilled", "cancelled"].includes(commitment.status)) return null;
  const normalize = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]/g, "").trim();
  if (normalize(commitment.title) === normalize(baseline.promisedTitle)) return null;
  return {
    id: id("drift"),
    commitmentId: commitment.id,
    baselineId: baseline.id,
    kind: "scope_change",
    severity: "warning",
    summary: `Commitment scope changed: “${baseline.promisedTitle}” → “${commitment.title}”.`,
    details: { promisedTitle: baseline.promisedTitle, currentTitle: commitment.title },
    refs: baseline.sourceRef ? [baseline.sourceRef] : [],
    detectedAt: now.toISOString(),
  };
};

/** Evidence staleness / decision change: newest evidence contradicts or is stale. */
export const detectEvidenceDrift: DriftDetector = ({ commitment, evidence, now = new Date() }) => {
  if (["fulfilled", "cancelled"].includes(commitment.status)) return null;
  if (evidence.length === 0) {
    return {
      id: id("drift"),
      commitmentId: commitment.id,
      kind: "evidence_stale",
      severity: "warning",
      summary: "No supporting evidence is attached to this commitment.",
      details: { evidenceCount: 0 },
      refs: [],
      detectedAt: now.toISOString(),
    };
  }
  const stale = evidence.filter((e) => {
    const ref = e.sourceUpdatedAt ?? e.capturedAt;
    const d = new Date(ref);
    return !Number.isNaN(d.getTime()) && daysBetween(now, d) > STALE_DAYS;
  });
  const rejected = evidence.filter((e) => e.verificationStatus === "rejected");
  if (stale.length > 0 || rejected.length > 0) {
    const kinds: DriftKind[] = [];
    if (stale.length) kinds.push("evidence_stale");
    if (rejected.length) kinds.push("decision_change");
    return {
      id: id("drift"),
      commitmentId: commitment.id,
      kind: kinds[0],
      severity: "warning",
      summary: [
        stale.length ? `${stale.length} evidence item(s) are stale (> ${STALE_DAYS}d).` : null,
        rejected.length ? `${rejected.length} evidence item(s) were rejected.` : null,
      ].filter(Boolean).join(" "),
      details: { staleIds: stale.map((s) => s.id), rejectedIds: rejected.map((r) => r.id) },
      refs: [...stale, ...rejected].map((e) => e.sourceId),
      detectedAt: now.toISOString(),
    };
  }
  return null;
};

export const DRIFT_DETECTORS: DriftDetector[] = [
  detectDeadlineDeviation,
  detectBlocker,
  detectOwnerChange,
  detectScopeChange,
  detectEvidenceDrift,
];

/** Run all detectors; returns events (dedup handled by caller via details hash). */
export function detectDrift(ctx: DriftContext): DriftEvent[] {
  return DRIFT_DETECTORS.map((d) => d(ctx)).filter((e): e is DriftEvent => e !== null);
}
