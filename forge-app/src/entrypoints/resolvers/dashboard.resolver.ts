import { container } from "../../container";
import { requireUser } from "../../security/authorization";
import { listCommitments, getCommitment, createCommitment, updateCommitment, setCommitmentStatus } from "../../application/commitments/create-commitment";
import { extractCandidate } from "../../application/commitments/extract-candidate";
import { evaluateRisk, explainRisk } from "../../application/risk/risk-service";
import { attachEvidence, retrieveEvidence } from "../../application/evidence/evidence-service";
import { upsertAccount, getAccountOverview } from "../../application/accounts/account-service";
import { proposeAction, approveAction, executeApprovedAction } from "../../application/actions/action-service";
import { captureBaseline, runDriftDetection, listDrift, listOpenDrift } from "../../application/drift/drift-service";
import type { DriftDeps } from "../../application/drift/drift-service";
import { generateRecoveryPlan, decideRecoveryPlan, listRecoveryPlans, investigateCommitmentRelationships } from "../../application/recovery/recovery-service";
import type { RecoveryDeps } from "../../application/recovery/recovery-service";
import { getAccountExposure } from "../../application/accounts/account-exposure-service";
import type { ExposureDeps } from "../../application/accounts/account-exposure-service";
import type { CommitmentDeps } from "../../application/commitments/create-commitment";
import type { RiskDeps } from "../../application/risk/risk-service";
import type { EvidenceDeps } from "../../application/evidence/evidence-service";
import type { AccountDeps } from "../../application/accounts/account-service";
import type { ActionDeps } from "../../application/actions/action-service";

/**
 * Custom UI resolver — single `ui-resolver` Forge function dispatches here
 * by key. Every handler delegates to application use-cases.
 */
export async function handleResolver(key: string, payload: Record<string, unknown>, context?: { accountId?: string }) {
  const user = requireUser(context);
  const c = container("asUser"); // user-scoped Atlassian reads

  const commitmentDeps: CommitmentDeps = {
    commitments: c.commitments,
    evidence: c.evidence,
    riskSnapshots: c.riskSnapshots,
    relatedWork: c.relatedWork,
    audit: c.audit,
  };
  const riskDeps: RiskDeps = {
    commitments: c.commitments,
    evidence: c.evidence,
    relatedWork: c.relatedWork,
    riskSnapshots: c.riskSnapshots,
  };
  const evidenceDeps: EvidenceDeps = {
    evidence: c.evidence,
    commitments: c.commitments,
    audit: c.audit,
  };
  const accountDeps: AccountDeps = { accounts: c.accounts, audit: c.audit };
  const actionDeps: ActionDeps = {
    proposals: c.proposals,
    audit: c.audit,
    commitments: c.commitments,
    jira: c.jira,
  };
  const driftDeps: DriftDeps = {
    commitments: c.commitments,
    baselines: c.baselines,
    drift: c.drift,
    evidence: c.evidence,
    relatedWork: c.relatedWork,
    audit: c.audit,
  };
  const recoveryDeps: RecoveryDeps = {
    recovery: c.recovery,
    drift: c.drift,
    commitments: c.commitments,
    proposals: c.proposals,
    audit: c.audit,
    relatedWork: c.relatedWork,
    jira: c.jira,
    graph: c.graph,
  };
  const exposureDeps: ExposureDeps = {
    commitments: c.commitments,
    accounts: c.accounts,
    riskSnapshots: c.riskSnapshots,
  };

  switch (key) {
    case "getDashboard": {
      const [commitments, pendingActions, candidates] = await Promise.all([
        c.commitments.listAll(300),
        c.proposals.listByStatus("pending"),
        c.commitments.listCandidates(),
      ]);
      const riskMap = await c.riskSnapshots.latestForMany(commitments.map((x) => x.id));
      const active = commitments.filter((x) => x.status === "active");
      const atRisk = active.filter((x) => {
        const lvl = riskMap.get(x.id)?.level;
        return lvl === "at_risk" || lvl === "overdue";
      });
      const overdue = active.filter((x) => x.dueAt && new Date(x.dueAt) < new Date());
      return {
        kpis: {
          total: commitments.length,
          active: active.length,
          candidates: candidates.length,
          atRisk: atRisk.length,
          overdue: overdue.length,
          pendingActions: pendingActions.length,
        },
        atRiskCommitments: atRisk.slice(0, 10).map((x) => ({
          id: x.id,
          title: x.title,
          dueAt: x.dueAt,
          risk: riskMap.get(x.id)?.level,
        })),
        upcomingDeadlines: active
          .filter((x) => x.dueAt)
          .sort((a, b) => (a.dueAt ?? "").localeCompare(b.dueAt ?? ""))
          .slice(0, 10)
          .map((x) => ({ id: x.id, title: x.title, dueAt: x.dueAt, status: x.status })),
      };
    }

    case "listCommitments": {
      return listCommitments(commitmentDeps, {
        status: payload.status as never,
        accountId: payload.accountId as string | undefined,
      });
    }

    case "getCommitmentPassport":
    case "getPromisePassport": {
      const id = payload.id as string;
      const commitment = await getCommitment(commitmentDeps, id);
      if (!commitment) return null;
      const [evidence, relatedWork, risk, auditTrail, actions, baseline, driftEvents, recoveryPlan] = await Promise.all([
        retrieveEvidence(evidenceDeps, id),
        c.relatedWork.listByCommitment(id),
        explainRisk(riskDeps, id),
        c.audit.listByEntity(id, 50),
        c.proposals.listByCommitment(id),
        c.baselines.latestFor(id),
        c.drift.listByCommitment(id),
        c.recovery.latestFor(id),
      ]);
      return { commitment, evidence, relatedWork, risk, auditTrail, actions, baseline, driftEvents, recoveryPlan };
    }

    case "createCommitment":
      return createCommitment(commitmentDeps, payload.draft as never, user.accountId);

    case "updateCommitment":
      return updateCommitment(commitmentDeps, payload.id as string, payload.patch as never, user.accountId);

    case "setCommitmentStatus":
      return setCommitmentStatus(commitmentDeps, payload.id as string, payload.status as never, user.accountId);

    case "extractCandidates":
      return extractCandidate(
        { ...commitmentDeps, jira: c.jira, confluence: c.confluence },
        payload.source as never,
        user.accountId
      );

    case "listEvidence":
      return retrieveEvidence(evidenceDeps, payload.commitmentId as string);

    case "attachEvidence":
      return attachEvidence(evidenceDeps, payload.evidence as never, user.accountId);

    case "upsertAccount":
      return upsertAccount(accountDeps, payload.account as never, user.accountId);

    case "getAccountOverview":
      return getAccountOverview(accountDeps, payload.accountId as string);

    case "evaluateRisk":
      return evaluateRisk(riskDeps, payload.commitmentId as string);

    case "explainRisk":
      return explainRisk(riskDeps, payload.commitmentId as string);

    case "listPendingActions":
      return c.proposals.listByStatus("pending");

    case "approveActionProposal":
      return approveAction(actionDeps, payload.proposalId as string, user.accountId);

    case "rejectActionProposal": {
      const proposal = await c.proposals.get(payload.proposalId as string);
      if (!proposal) throw new Error("Proposal not found");
      const updated = await c.proposals.update(proposal.id, {
        status: "rejected",
        decidedBy: user.accountId,
        decidedAt: new Date().toISOString(),
      });
      await c.audit.record({
        entityType: "action-proposal",
        entityId: proposal.id,
        action: "action.rejected",
        actorAccountId: user.accountId,
      });
      return updated;
    }

    case "executeActionProposal":
      return executeApprovedAction(actionDeps, payload.proposalId as string, user.accountId);

    case "captureBaseline":
      return captureBaseline(driftDeps, payload.commitmentId as string, user.accountId, Boolean(payload.force));

    case "detectDrift":
      return runDriftDetection(driftDeps, payload.commitmentId as string);

    case "listDriftEvents":
      return listDrift(driftDeps, payload.commitmentId as string);

    case "getDriftRadar": {
      const open = await listOpenDrift(driftDeps, 100);
      const commitments = await c.commitments.listAll(300);
      const byId = new Map(commitments.map((x) => [x.id, x]));
      return open.map((d) => ({
        ...d,
        commitmentTitle: byId.get(d.commitmentId)?.title,
        dueAt: byId.get(d.commitmentId)?.dueAt,
        accountId: byId.get(d.commitmentId)?.accountId,
      }));
    }

    case "generateRecoveryPlan":
      return generateRecoveryPlan(recoveryDeps, payload.commitmentId as string, user.accountId);

    case "listRecoveryPlans":
      return listRecoveryPlans(recoveryDeps, payload.status as never);

    case "decideRecoveryPlan":
      return decideRecoveryPlan(recoveryDeps, payload.planId as string, Boolean(payload.approve), user.accountId);

    case "getAccountExposure":
      return getAccountExposure(exposureDeps);

    case "investigateCommitment":
      return investigateCommitmentRelationships(recoveryDeps, payload.commitmentId as string);

    case "getIssuePanel": {
      // Jira issue panel: which commitments depend on this issue?
      const issueKey = (payload.issueKey as string) ?? "";
      if (!issueKey) return { issueKey: null, commitments: [] };
      const all = await c.commitments.listAll(500);
      const matches = all.filter(
        (x) =>
          x.relatedWorkIds.includes(issueKey) ||
          x.sourceRef === `jira:${issueKey}` ||
          x.sourceRef?.endsWith(`:${issueKey}`)
      );
      const riskMap = await c.riskSnapshots.latestForMany(matches.map((m) => m.id));
      return {
        issueKey,
        commitments: matches.map((m) => ({
          id: m.id,
          title: m.title,
          status: m.status,
          dueAt: m.dueAt,
          risk: riskMap.get(m.id)?.level ?? null,
        })),
      };
    }

    case "listActionProposals": {
      const status = (payload.status as never) ?? "pending";
      return c.proposals.listByStatus(status);
    }

    case "seedDemoData": {
      // Dev/demo helper — seeds the Acme scenario. Remove before production.
      const { seedDemoScenario } = await import("../../application/demo/seed-demo");
      return seedDemoScenario(
        {
          commitments: c.commitments,
          accounts: c.accounts,
          evidence: c.evidence,
          relatedWork: c.relatedWork,
          riskSnapshots: c.riskSnapshots,
          baselines: c.baselines,
          drift: c.drift,
          audit: c.audit,
        },
        user.accountId
      );
    }

    case "getGraphRelations": {
      const { kind, id } = payload as { kind: "issue" | "page"; id: string };
      const rels =
        kind === "issue"
          ? await c.graph.relationshipsForIssue(id)
          : await c.graph.relationshipsForPage(id);
      return rels;
    }

    default:
      throw new Error(`Unknown resolver key: ${key}`);
  }
}
