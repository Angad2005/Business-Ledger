import { container } from "../../container";
import { proposeAction, approveAction, executeApprovedAction } from "../../application/actions/action-service";
import type { ActionDeps } from "../../application/actions/action-service";

/**
 * Write-side Rovo actions. `propose_*` only creates a pending proposal.
 * Approval and execution are separate functions — the agent can never
 * approve its own proposals; `decidedBy` comes from the Forge context user.
 */
function deps(): ActionDeps {
  const c = container("asApp");
  return {
    proposals: c.proposals,
    audit: c.audit,
    commitments: c.commitments,
    jira: c.jira,
  };
}

export async function proposeFollowUpAction(event: {
  payload?: { commitmentId?: string; projectKey?: string; summary?: string; description?: string; assigneeAccountId?: string; dueAt?: string };
}) {
  const p = event?.payload ?? {};
  if (!p.commitmentId || !p.projectKey || !p.summary) {
    throw new Error("propose_follow_up requires commitmentId, projectKey and summary");
  }
  const proposal = await proposeAction(
    deps(),
    {
      commitmentId: p.commitmentId,
      actionKey: "propose-follow-up",
      payload: {
        projectKey: p.projectKey,
        summary: p.summary,
        description: p.description,
        assigneeAccountId: p.assigneeAccountId,
        dueAt: p.dueAt,
      },
    },
    "rovo:promise-keeper"
  );
  return { proposal };
}

export async function prepareCustomerUpdateAction(event: {
  payload?: { commitmentId?: string; draft?: string };
}) {
  const p = event?.payload ?? {};
  if (!p.commitmentId) throw new Error("prepare_customer_update requires commitmentId");
  const proposal = await proposeAction(
    deps(),
    {
      commitmentId: p.commitmentId,
      actionKey: "prepare-customer-update",
      payload: { draft: p.draft ?? "" },
    },
    "rovo:promise-keeper"
  );
  return { proposal };
}

export async function verifyDeliveryAction(event: {
  payload?: { commitmentId?: string; note?: string };
  context?: { accountId?: string };
}) {
  const p = event?.payload ?? {};
  if (!p.commitmentId) throw new Error("verify_delivery requires commitmentId");
  const c = container("asUser");
  // Verification re-evaluates risk; fulfillment still requires human status change.
  const { evaluateRisk } = await import("../../application/risk/risk-service");
  const assessment = await evaluateRisk(
    {
      commitments: c.commitments,
      evidence: c.evidence,
      relatedWork: c.relatedWork,
      riskSnapshots: c.riskSnapshots,
    },
    p.commitmentId
  );
  await c.audit.record({
    entityType: "commitment",
    entityId: p.commitmentId,
    action: "delivery.verification_requested",
    actorAccountId: event?.context?.accountId ?? "rovo:promise-keeper",
    detail: { note: p.note },
  });
  return { assessment };
}

export async function approveActionHandler(event: {
  payload?: { proposalId?: string };
  context?: { accountId?: string };
}) {
  const proposalId = event?.payload?.proposalId;
  const decidedBy = event?.context?.accountId;
  if (!proposalId) throw new Error("approve_action requires proposalId");
  if (!decidedBy) throw new Error("approve_action requires an authenticated user context");
  return { proposal: await approveAction(deps(), proposalId, decidedBy) };
}

export async function executeApprovedActionHandler(event: {
  payload?: { proposalId?: string };
  context?: { accountId?: string };
}) {
  const proposalId = event?.payload?.proposalId;
  const executedBy = event?.context?.accountId ?? "system";
  if (!proposalId) throw new Error("execute_approved_action requires proposalId");
  return { proposal: await executeApprovedAction(deps(), proposalId, executedBy) };
}
