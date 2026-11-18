export type ActionProposalStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "executed"
  | "failed";

export interface ActionProposal {
  id: string;
  commitmentId: string;
  actionKey: string; // e.g. "propose-follow-up", "prepare-customer-update"
  payload: Record<string, unknown>;
  proposedBy: string; // accountId — agent acts on behalf of invoking user
  status: ActionProposalStatus;
  result?: Record<string, unknown>;
  error?: string;
  createdAt: string;
  decidedBy?: string;
  decidedAt?: string;
}
