/** Shared UI types mirroring forge-app/src/domain — keep in sync. */

export type CommitmentStatus = "candidate" | "draft" | "active" | "fulfilled" | "cancelled";
export type RiskLevel = "clear" | "watch" | "at_risk" | "overdue";
export type ActionProposalStatus = "pending" | "approved" | "rejected" | "executed" | "failed";

export interface Commitment {
  id: string;
  title: string;
  description: string;
  accountId?: string;
  ownerAccountId?: string;
  promisedBy?: string;
  dueAt?: string;
  status: CommitmentStatus;
  evidenceIds: string[];
  relatedWorkIds: string[];
  sourceRef?: string;
  sourceUrl?: string;
  createdBy: string;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface Evidence {
  id: string;
  commitmentId: string;
  source: "jira" | "confluence" | "jsm" | "manual";
  sourceId: string;
  sourceUrl: string;
  excerpt?: string;
  capturedAt: string;
  evidenceType: "promise" | "decision" | "delivery" | "blocker";
  verificationStatus: "unverified" | "verified" | "stale" | "rejected";
}

export interface RelatedWork {
  id: string;
  commitmentId: string;
  product: "jira" | "confluence" | "jsm";
  sourceId: string;
  title: string;
  status: string;
  assigneeAccountId?: string;
  dueAt?: string;
  url: string;
  isBlocked: boolean;
}

export interface RiskReason {
  code: string;
  description: string;
  summary?: string;
  severity: "low" | "medium" | "high";
  evidenceIds: string[];
}

export interface RiskAssessment {
  id: string;
  commitmentId: string;
  level: RiskLevel;
  reasons: RiskReason[];
  evaluatedAt: string;
  engineVersion: string;
}

export interface ActionProposal {
  id: string;
  commitmentId: string;
  actionKey: string;
  payload: Record<string, unknown>;
  proposedBy: string;
  status: ActionProposalStatus;
  result?: Record<string, unknown>;
  error?: string;
  createdAt: string;
  decidedBy?: string;
  decidedAt?: string;
}

export interface Passport {
  commitment: Commitment;
  evidence: Evidence[];
  relatedWork: RelatedWork[];
  risk: RiskAssessment | null;
  auditTrail: { id: string; action: string; actorAccountId: string; createdAt: string; detail?: Record<string, unknown> }[];
  actions: ActionProposal[];
  baseline?: CommitmentBaseline | null;
  driftEvents?: DriftEvent[];
  recoveryPlan?: RecoveryPlan | null;
}

export interface CommitmentBaseline {
  id: string;
  commitmentId: string;
  promisedTitle: string;
  promisedDescription?: string;
  customerDeadline?: string;
  scopeSummary?: string;
  promisedBy?: string;
  ownerAccountId?: string;
  sourceRef?: string;
  sourceUrl?: string;
  version: number;
  capturedAt: string;
  capturedBy: string;
}

export interface DriftEvent {
  id: string;
  commitmentId: string;
  baselineId?: string;
  kind: "deadline_deviation" | "scope_change" | "owner_change" | "blocker" | "decision_change" | "evidence_stale";
  severity: "info" | "warning" | "critical";
  summary: string;
  details: Record<string, unknown>;
  refs: string[];
  detectedAt: string;
  resolvedAt?: string;
  resolvedBy?: string;
}

export interface RecoveryStep {
  id: string;
  kind: "investigate" | "create_task" | "reforecast" | "customer_update";
  title: string;
  description: string;
  status: "pending" | "proposed" | "approved" | "done" | "skipped";
  actionProposalId?: string;
}

export interface RecoveryPlan {
  id: string;
  commitmentId: string;
  driftEventIds: string[];
  summary: string;
  steps: RecoveryStep[];
  status: "draft" | "pending_approval" | "approved" | "rejected" | "completed";
  createdBy: string;
  approvedBy?: string;
  approvedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AccountExposure {
  accountId: string;
  accountName?: string;
  tier?: string;
  activeCommitments: number;
  atRiskCommitments: number;
  overdueCommitments: number;
  exposureScore: number;
  topRisks: { commitmentId: string; title: string; level: string; dueAt?: string }[];
}

export interface DashboardData {
  kpis: {
    total: number;
    active: number;
    candidates: number;
    atRisk: number;
    overdue: number;
    pendingActions: number;
  };
  atRiskCommitments: { id: string; title: string; dueAt?: string; risk?: RiskLevel }[];
  upcomingDeadlines: { id: string; title: string; dueAt?: string; status: CommitmentStatus }[];
}

export interface GraphRelationship {
  sourceType: string;
  sourceId: string;
  targetType: string;
  targetId: string;
  relationship: string;
}
