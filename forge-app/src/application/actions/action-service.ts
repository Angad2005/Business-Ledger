import type { ActionProposal } from "../../domain/actions/action-proposal.entity";
import { canDecide } from "../../domain/actions/action-approval.policy";
import type { ActionProposalRepository } from "../../ports/action-proposal.repository";
import type { AuditRepository } from "../../ports/audit.repository";
import type { JiraGateway } from "../../ports/jira.gateway";
import type { CommitmentRepository } from "../../ports/commitment.repository";

export interface ActionDeps {
  proposals: ActionProposalRepository;
  audit: AuditRepository;
  commitments: CommitmentRepository;
  jira: JiraGateway;
}

export async function proposeAction(
  deps: ActionDeps,
  input: {
    commitmentId: string;
    actionKey: string;
    payload: Record<string, unknown>;
  },
  proposedBy: string
): Promise<ActionProposal> {
  const proposal = await deps.proposals.create({
    commitmentId: input.commitmentId,
    actionKey: input.actionKey,
    payload: input.payload,
    proposedBy,
  });
  await deps.audit.record({
    entityType: "action-proposal",
    entityId: proposal.id,
    action: "action.proposed",
    actorAccountId: proposedBy,
    detail: { actionKey: input.actionKey, commitmentId: input.commitmentId },
  });
  return proposal;
}

export async function approveAction(
  deps: ActionDeps,
  proposalId: string,
  decidedBy: string
): Promise<ActionProposal> {
  const proposal = await deps.proposals.get(proposalId);
  if (!proposal) throw new Error(`Action proposal not found: ${proposalId}`);
  if (!canDecide(proposal)) throw new Error(`Action proposal ${proposalId} is not pending`);
  const updated = await deps.proposals.update(proposalId, {
    status: "approved",
    decidedBy,
    decidedAt: new Date().toISOString(),
  });
  await deps.audit.record({
    entityType: "action-proposal",
    entityId: proposalId,
    action: "action.approved",
    actorAccountId: decidedBy,
  });
  return updated;
}

export async function executeApprovedAction(
  deps: ActionDeps,
  proposalId: string,
  executedBy: string
): Promise<ActionProposal> {
  const proposal = await deps.proposals.get(proposalId);
  if (!proposal) throw new Error(`Action proposal not found: ${proposalId}`);
  if (proposal.status !== "approved") {
    throw new Error(`Action proposal ${proposalId} must be approved before execution (status=${proposal.status})`);
  }
  try {
    const result = await runAction(deps, proposal);
    const updated = await deps.proposals.update(proposalId, {
      status: "executed",
      result,
    });
    await deps.audit.record({
      entityType: "action-proposal",
      entityId: proposalId,
      action: "action.executed",
      actorAccountId: executedBy,
      detail: { actionKey: proposal.actionKey },
    });
    return updated;
  } catch (err) {
    await deps.proposals.update(proposalId, {
      status: "failed",
      error: err instanceof Error ? err.message : String(err),
    });
    throw err;
  }
}

async function runAction(deps: ActionDeps, proposal: ActionProposal): Promise<Record<string, unknown>> {
  switch (proposal.actionKey) {
    case "propose-follow-up": {
      const p = proposal.payload as { projectKey: string; summary: string; description?: string; assigneeAccountId?: string; dueAt?: string };
      const issue = await deps.jira.createIssue({
        projectKey: p.projectKey,
        summary: p.summary,
        description: p.description,
        assigneeAccountId: p.assigneeAccountId,
        dueAt: p.dueAt,
        labels: ["promise-ledger", `commitment:${proposal.commitmentId}`],
      });
      // Link created issue back to the commitment
      const c = await deps.commitments.get(proposal.commitmentId);
      if (c) {
        await deps.commitments.update(
          proposal.commitmentId,
          { relatedWorkIds: [...new Set([...c.relatedWorkIds, issue.key])] },
          proposal.decidedBy ?? proposal.proposedBy
        );
      }
      return { jiraIssue: issue };
    }
    case "prepare-customer-update": {
      // Drafting only — the draft is stored in the proposal result for review.
      return { draft: proposal.payload.draft ?? "(draft pending review)" };
    }
    default:
      throw new Error(`Unknown action key: ${proposal.actionKey}`);
  }
}
