import type { RecoveryPlan, RecoveryStep } from "../../domain/recovery/recovery.types";
import { canDecidePlan } from "../../domain/recovery/recovery.entity";
import type { RecoveryRepository } from "../../ports/recovery.repository";
import type { DriftRepository } from "../../ports/drift.repository";
import type { CommitmentRepository } from "../../ports/commitment.repository";
import type { ActionProposalRepository } from "../../ports/action-proposal.repository";
import type { AuditRepository } from "../../ports/audit.repository";
import type { RelatedWorkRepository } from "../../ports/related-work.repository";
import type { JiraGateway } from "../../ports/jira.gateway";
import type { TeamworkGraphGateway } from "../../ports/teamwork-graph.gateway";
import type { DriftEvent } from "../../domain/drift/drift.types";

export interface RecoveryDeps {
  recovery: RecoveryRepository;
  drift: DriftRepository;
  commitments: CommitmentRepository;
  proposals: ActionProposalRepository;
  audit: AuditRepository;
  relatedWork: RelatedWorkRepository;
  jira: JiraGateway;
  graph: TeamworkGraphGateway;
}

function stepId() {
  return `step_${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Generate a recovery plan from open drift events. Deterministic step
 * templates keyed by drift kind — PromiseKeeper narrates, humans approve.
 */
export async function generateRecoveryPlan(
  deps: RecoveryDeps,
  commitmentId: string,
  createdBy: string
): Promise<RecoveryPlan> {
  const commitment = await deps.commitments.get(commitmentId);
  if (!commitment) throw new Error(`Commitment not found: ${commitmentId}`);

  const openDrift = (await deps.drift.listByCommitment(commitmentId)).filter((d) => !d.resolvedAt);
  const work = await deps.relatedWork.listByCommitment(commitmentId);
  const blockedKeys = work.filter((w) => w.isBlocked).map((w) => w.sourceId);

  const steps: RecoveryStep[] = [];

  // Step 1: always investigate the blocker/dependency via graph
  if (openDrift.some((d) => d.kind === "blocker") || blockedKeys.length > 0) {
    steps.push({
      id: stepId(),
      kind: "investigate",
      title: `Investigate blocker${blockedKeys.length ? ` on ${blockedKeys.join(", ")}` : ""}`,
      description: "Use Teamwork Graph to identify the team/person who can unblock the delivery work.",
      status: "pending",
    });
  }

  // Step 2: recovery Jira task proposal
  const projectKey = commitment.sourceRef?.startsWith("jira:")
    ? commitment.sourceRef.split(":")[1]?.split("-")[0]
    : undefined;
  if (projectKey || blockedKeys.length > 0) {
    steps.push({
      id: stepId(),
      kind: "create_task",
      title: "Create recovery task",
      description: `Propose a Jira task to recover the ${commitment.title} commitment${commitment.dueAt ? ` before ${commitment.dueAt}` : ""}.`,
      status: "pending",
    });
  }

  // Step 3: reforecast
  if (openDrift.some((d) => d.kind === "deadline_deviation")) {
    steps.push({
      id: stepId(),
      kind: "reforecast",
      title: "Reassess delivery forecast",
      description: "Re-estimate delivery against the customer deadline and update related work due dates.",
      status: "pending",
    });
  }

  // Step 4: customer update draft
  steps.push({
    id: stepId(),
    kind: "customer_update",
    title: "Prepare customer update",
    description: "Draft an accurate customer-facing status update grounded in verified evidence.",
    status: "pending",
  });

  const plan: RecoveryPlan = {
    id: "",
    commitmentId,
    driftEventIds: openDrift.map((d) => d.id),
    summary: openDrift.length
      ? `Recovery plan for ${commitment.title}: ${openDrift.length} open drift signal(s) — ${openDrift.map((d) => d.kind).join(", ")}.`
      : `Recovery plan for ${commitment.title}: no open drift detected; verify delivery readiness.`,
    steps,
    status: "pending_approval",
    createdBy,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const saved = await deps.recovery.save(plan);
  await deps.audit.record({
    entityType: "recovery-plan",
    entityId: saved.id,
    action: "recovery.proposed",
    actorAccountId: createdBy,
    detail: { commitmentId, driftEvents: openDrift.length, steps: steps.length },
  });
  return saved;
}

export async function decideRecoveryPlan(
  deps: RecoveryDeps,
  planId: string,
  approve: boolean,
  decidedBy: string
): Promise<RecoveryPlan> {
  const plan = await deps.recovery.get(planId);
  if (!plan) throw new Error(`Recovery plan not found: ${planId}`);
  if (!canDecidePlan(plan)) throw new Error(`Recovery plan ${planId} is not pending approval`);

  const next: RecoveryPlan = {
    ...plan,
    status: approve ? "approved" : "rejected",
    approvedBy: decidedBy,
    approvedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  const saved = await deps.recovery.save(next);
  await deps.audit.record({
    entityType: "recovery-plan",
    entityId: planId,
    action: approve ? "recovery.approved" : "recovery.rejected",
    actorAccountId: decidedBy,
  });

  // On approval, materialize action proposals for executable steps
  if (approve) {
    const steps = plan.steps.map((step) => ({ ...step }));
    for (const step of steps) {
      if (step.kind === "create_task") {
        const commitment = await deps.commitments.get(plan.commitmentId);
        const projectKey = commitment?.sourceRef?.startsWith("jira:")
          ? commitment.sourceRef.split(":")[1]?.split("-")[0]
          : "";
        if (projectKey) {
          const proposal = await deps.proposals.create({
            commitmentId: plan.commitmentId,
            actionKey: "propose-follow-up",
            payload: {
              projectKey,
              summary: `Recovery: ${commitment?.title ?? plan.commitmentId}`,
              description: `Recovery step from plan ${planId}: ${step.description}`,
              labels: ["promise-ledger", "recovery", `plan:${planId}`],
            },
            proposedBy: "system:recovery-plan",
          });
          step.actionProposalId = proposal.id;
          step.status = "proposed";
        }
      } else if (step.kind === "customer_update") {
        const proposal = await deps.proposals.create({
          commitmentId: plan.commitmentId,
          actionKey: "prepare-customer-update",
          payload: { draft: "", recoveryPlanId: planId },
          proposedBy: "system:recovery-plan",
        });
        step.actionProposalId = proposal.id;
        step.status = "proposed";
      }
    }
    return deps.recovery.save({ ...saved, steps, updatedAt: new Date().toISOString() });
  }

  return saved;
}

export async function listRecoveryPlans(
  deps: RecoveryDeps,
  status?: RecoveryPlan["status"]
): Promise<RecoveryPlan[]> {
  return status ? deps.recovery.listByStatus(status) : deps.recovery.listByStatus("pending_approval");
}

/** Relationship-aware investigation: who/what can unblock this commitment. */
export async function investigateCommitmentRelationships(
  deps: RecoveryDeps,
  commitmentId: string
): Promise<{ relationships: Awaited<ReturnType<TeamworkGraphGateway["relationshipsForIssue"]>>; people: { accountId: string }[] }> {
  const work = await deps.relatedWork.listByCommitment(commitmentId);
  const firstIssue = work.find((w) => w.product === "jira")?.sourceId;
  if (!firstIssue) return { relationships: [], people: [] };
  const [relationships, people] = await Promise.all([
    deps.graph.relationshipsForIssue(firstIssue),
    deps.graph.peopleForIssue(firstIssue),
  ]);
  return { relationships, people };
}
