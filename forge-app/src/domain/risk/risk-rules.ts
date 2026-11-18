import type { RiskContext, RiskRule, RiskRuleResult } from "./risk-engine";
import { maxRisk } from "./risk.types";
import type { RiskLevel } from "./risk.types";

const DAY_MS = 24 * 60 * 60 * 1000;
const STALE_EVIDENCE_DAYS = 30;

function daysBetween(a: Date, b: Date): number {
  return (a.getTime() - b.getTime()) / DAY_MS;
}

/** R001 — deadline passed and commitment not fulfilled/cancelled. */
export const R001_overdue: RiskRule = ({ commitment, now = new Date() }) => {
  if (!commitment.dueAt) return null;
  const due = new Date(commitment.dueAt);
  if (Number.isNaN(due.getTime())) return null;
  if (due.getTime() < now.getTime() && !["fulfilled", "cancelled"].includes(commitment.status)) {
    return {
      code: "R001",
      description: `Promised deadline ${commitment.dueAt} has passed and the commitment is still ${commitment.status}.`,
      severity: "high",
      evidenceIds: [],
    };
  }
  return null;
};

/** R002 — no responsible owner. */
export const R002_missingOwner: RiskRule = ({ commitment }) => {
  if (["fulfilled", "cancelled"].includes(commitment.status)) return null;
  if (!commitment.ownerAccountId) {
    return {
      code: "R002",
      description: "No responsible owner is assigned to this commitment.",
      severity: "high",
      evidenceIds: [],
    };
  }
  return null;
};

/** R003 — a linked Jira issue is blocked. */
export const R003_blockedWork: RiskRule = ({ commitment, relatedWork }) => {
  if (["fulfilled", "cancelled"].includes(commitment.status)) return null;
  const blocked = relatedWork.filter((w) => w.product === "jira" && w.isBlocked);
  if (blocked.length === 0) return null;
  return {
    code: "R003",
    description: `Linked Jira work is blocked: ${blocked.map((b) => b.sourceId).join(", ")}.`,
    severity: "high",
    evidenceIds: commitment.evidenceIds,
  };
};

/** R004 — related issue due date exceeds the customer promise deadline. */
export const R004_workDueAfterPromise: RiskRule = ({ commitment, relatedWork }) => {
  if (!commitment.dueAt || ["fulfilled", "cancelled"].includes(commitment.status)) return null;
  const promised = new Date(commitment.dueAt);
  const late = relatedWork.filter((w) => {
    if (!w.dueAt) return false;
    const d = new Date(w.dueAt);
    return !Number.isNaN(d.getTime()) && d.getTime() > promised.getTime();
  });
  if (late.length === 0) return null;
  return {
    code: "R004",
    description: `Delivery work is scheduled beyond the promised date: ${late
      .map((l) => `${l.sourceId} due ${l.dueAt}`)
      .join("; ")}.`,
    severity: "high",
    evidenceIds: commitment.evidenceIds,
  };
};

/** R005 — delivery evidence missing on an active commitment past mid-life. */
export const R005_missingDeliveryEvidence: RiskRule = ({ commitment, evidence, now = new Date() }) => {
  if (commitment.status !== "active" || !commitment.dueAt) return null;
  const due = new Date(commitment.dueAt);
  const halfLife = daysBetween(due, now);
  const hasDelivery = evidence.some((e) => e.evidenceType === "delivery" && e.verificationStatus !== "rejected");
  if (!hasDelivery && halfLife > 0 && daysBetween(due, now) < 0) {
    // due soon/passed without delivery evidence
    return {
      code: "R005",
      description: "No verified delivery evidence has been attached to this commitment.",
      severity: "medium",
      evidenceIds: [],
    };
  }
  return null;
};

/** R006 — evidence is outdated. */
export const R006_staleEvidence: RiskRule = ({ commitment, evidence, now = new Date() }) => {
  if (["fulfilled", "cancelled"].includes(commitment.status) || evidence.length === 0) return null;
  const stale = evidence.filter((e) => {
    const ref = e.sourceUpdatedAt ?? e.capturedAt;
    const d = new Date(ref);
    return !Number.isNaN(d.getTime()) && daysBetween(now, d) > STALE_EVIDENCE_DAYS;
  });
  if (stale.length === 0) return null;
  return {
    code: "R006",
    description: `${stale.length} evidence item(s) have not been refreshed in over ${STALE_EVIDENCE_DAYS} days.`,
    severity: "low",
    evidenceIds: stale.map((s) => s.id),
  };
};

/** R007 — deadline approaching with unfinished work or blocked items. */
export const R007_deadlineApproaching: RiskRule = ({ commitment, relatedWork, now = new Date() }) => {
  if (!commitment.dueAt || ["fulfilled", "cancelled"].includes(commitment.status)) return null;
  const due = new Date(commitment.dueAt);
  const daysLeft = daysBetween(due, now);
  if (daysLeft < 0 || daysLeft > 14) return null;
  const unfinished = relatedWork.filter((w) => !/done|closed|resolved/i.test(w.status));
  const blocked = relatedWork.some((w) => w.isBlocked);
  if (unfinished.length === 0 && !blocked) return null;
  return {
    code: "R007",
    description: `Deadline is ${Math.ceil(daysLeft)} day(s) away with ${unfinished.length} unfinished work item(s)${blocked ? " and blocked work" : ""}.`,
    severity: daysLeft <= 3 ? "high" : "medium",
    evidenceIds: commitment.evidenceIds,
  };
};

/** Rules are evaluated in order; all matching reasons are collected. */
export const RISK_RULES: RiskRule[] = [
  R001_overdue,
  R002_missingOwner,
  R003_blockedWork,
  R004_workDueAfterPromise,
  R005_missingDeliveryEvidence,
  R006_staleEvidence,
  R007_deadlineApproaching,
];

/** Map severity/count to a level; overdue reasons force `overdue`. */
export function levelFromReasons(reasons: { code: string; severity: string }[]): RiskLevel {
  if (reasons.length === 0) return "clear";
  if (reasons.some((r) => r.code === "R001")) return "overdue";
  if (reasons.some((r) => r.severity === "high")) return "at_risk";
  return "watch";
}

export function evaluate(ctx: RiskContext): RiskRuleResult {
  const reasons = RISK_RULES.map((rule) => rule(ctx)).filter(
    (r): r is NonNullable<typeof r> => r !== null
  );
  return { level: levelFromReasons(reasons), reasons };
}

export { maxRisk };
