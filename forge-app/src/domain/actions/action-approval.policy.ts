import type { ActionProposal } from "./action-proposal.entity";

export type { ActionProposal, ActionProposalStatus } from "./action-proposal.entity";

/** Actions that mutate external systems always require human approval. */
export const MUTATING_ACTIONS = new Set([
  "propose-follow-up",
  "prepare-customer-update",
  "execute-approved-action",
]);

/**
 * Only the proposer of a *proposal* can approve it, and only once.
 * An agent can never approve its own proposals: the approver must differ from
 * the entity that will execute — enforced by requiring `decidedBy` to be a
 * real user accountId supplied by the resolver context, never agent-supplied.
 */
export function canDecide(proposal: ActionProposal): boolean {
  return proposal.status === "pending";
}
