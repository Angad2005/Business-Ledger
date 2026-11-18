export type RecoveryStepKind =
  | "investigate"        // understand blocker/dependency
  | "create_task"        // propose a Jira follow-up task
  | "reforecast"         // reassess delivery estimate
  | "customer_update";   // draft customer communication

export type RecoveryStepStatus = "pending" | "proposed" | "approved" | "done" | "skipped";

export interface RecoveryStep {
  id: string;
  kind: RecoveryStepKind;
  title: string;
  description: string;
  status: RecoveryStepStatus;
  /** Linked action proposal id when kind requires approval. */
  actionProposalId?: string;
}

export type RecoveryPlanStatus =
  | "draft"
  | "pending_approval"
  | "approved"
  | "rejected"
  | "completed";

export interface RecoveryPlan {
  id: string;
  commitmentId: string;
  /** Drift events this plan addresses. */
  driftEventIds: string[];
  summary: string;
  steps: RecoveryStep[];
  status: RecoveryPlanStatus;
  createdBy: string; // "rovo:promise-keeper" or user accountId
  approvedBy?: string;
  approvedAt?: string;
  createdAt: string;
  updatedAt: string;
}
