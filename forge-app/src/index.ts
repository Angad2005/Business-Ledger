import Resolver from "@forge/resolver";
import { RESOLVER_KEYS } from "./entrypoints/resolvers/keys";
import { handleResolver } from "./entrypoints/resolvers/dashboard.resolver";
import {
  getCommitmentAction,
  searchCommitmentsAction,
  getAccountRisksAction,
  explainRiskAction,
  listRelatedWorkAction,
} from "./entrypoints/rovo-actions/read.actions";
import {
  proposeFollowUpAction,
  prepareCustomerUpdateAction,
  verifyDeliveryAction,
  approveActionHandler,
  executeApprovedActionHandler,
} from "./entrypoints/rovo-actions/write.actions";
import { jiraIssueUpdated, jiraIssueCreated } from "./entrypoints/events/jira-issue.events";
import { scheduledReconciliation } from "./entrypoints/events/scheduled-reconciliation";
import {
  investigateDriftAction,
  getCustomerExposureAction,
  proposeRecoveryPlanAction,
  investigateRelationshipsAction,
} from "./entrypoints/rovo-actions/rescue.actions";

/**
 * Register each Custom UI resolver key and delegate dispatch to the application layer.
 */
const resolver = new Resolver();
for (const key of Object.values(RESOLVER_KEYS)) {
  resolver.define(key, async (req) => {
    try {
      return await handleResolver(key, (req.payload ?? {}) as Record<string, unknown>, {
        accountId: req.context?.accountId as string | undefined,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      throw new Error(message);
    }
  });
}
export const uiResolver = resolver.getDefinitions();

// ---------- Rovo actions (also exposed via rovo:mcp) ----------
// Manifest function keys map to these export names:
//   get-commitment -> getCommitmentAction, etc.
export {
  getCommitmentAction,
  searchCommitmentsAction,
  getAccountRisksAction,
  explainRiskAction,
  listRelatedWorkAction,
  proposeFollowUpAction,
  prepareCustomerUpdateAction,
  verifyDeliveryAction,
  approveActionHandler as approveAction,
  executeApprovedActionHandler as executeApprovedAction,
};

// Short aliases for convenience
export const getCommitment = getCommitmentAction;
export const searchCommitments = searchCommitmentsAction;
export const getAccountRisks = getAccountRisksAction;
export const explainRisk = explainRiskAction;
export const listRelatedWork = listRelatedWorkAction;
export const proposeFollowUp = proposeFollowUpAction;
export const prepareCustomerUpdate = prepareCustomerUpdateAction;
export const verifyDelivery = verifyDeliveryAction;

// PromiseLedger 2.0 — rescue actions
export {
  investigateDriftAction,
  getCustomerExposureAction,
  proposeRecoveryPlanAction,
  investigateRelationshipsAction,
};
export const investigateDrift = investigateDriftAction;
export const getCustomerExposure = getCustomerExposureAction;
export const proposeRecoveryPlan = proposeRecoveryPlanAction;
export const investigateRelationships = investigateRelationshipsAction;

// ---------- Events ----------
export { jiraIssueUpdated, jiraIssueCreated, scheduledReconciliation };
