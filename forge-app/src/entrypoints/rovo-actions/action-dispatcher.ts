import { container } from "../../container";
import { requireUser } from "../../security/authorization";
import { getCommitment, listCommitments } from "../../application/commitments/create-commitment";
import { explainRisk, evaluateRisk } from "../../application/risk/risk-service";
import { retrieveEvidence } from "../../application/evidence/evidence-service";
import { proposeAction } from "../../application/actions/action-service";
import type { CommitmentDeps } from "../../application/commitments/create-commitment";
import type { RiskDeps } from "../../application/risk/risk-service";
import type { EvidenceDeps } from "../../application/evidence/evidence-service";
import type { ActionDeps } from "../../application/actions/action-service";

/**
 * Shared dispatcher for rovo:action functions AND the Custom UI resolver.
 * Rovo actions and MCP tools call the exact same application use-cases.
 */
export async function runRovoAction(
  actionKey: string,
  payload: Record<string, unknown>,
  context?: { accountId?: string }
) {
  const user = requireUser(context);
  const c = container("asUser");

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
  const actionDeps: ActionDeps = {
    proposals: c.proposals,
    audit: c.audit,
    commitments: c.commitments,
    jira: c.jira,
  };

  switch (actionKey) {
    case "get_commitment":
    case "get-commitment": {
      const id = (payload.commitmentId ?? payload.id) as string;
      const commitment = await getCommitment(commitmentDeps, id);
      if (!commitment) return { error: `Commitment not found: ${id}` };
      const [evidence, relatedWork, risk] = await Promise.all([
        retrieveEvidence(evidenceDeps, id),
        c.relatedWork.listByCommitment(id),
        explainRisk(riskDeps, id),
      ]);
      return { commitment, evidence, relatedWork, risk };
    }

    case "search_commitments":
    case "search-commitments": {
      const status = payload.status as never;
      const accountId = payload.accountId as string | undefined;
      const query = ((payload.query as string) ?? "").toLowerCase();
      let items = await listCommitments(commitmentDeps, { status, accountId });
      if (query) {
        items = items.filter(
          (x) =>
            x.title.toLowerCase().includes(query) ||
            x.description.toLowerCase().includes(query)
        );
      }
      return { commitments: items.slice(0, 50) };
    }

    case "get_account_risks":
    case "get-account-risks": {
      const accountId = payload.accountId as string;
      const commitments = await c.commitments.listByAccount(accountId);
      const riskMap = await c.riskSnapshots.latestForMany(commitments.map((x) => x.id));
      return {
        accountId,
        risks: commitments.map((x) => ({
          commitmentId: x.id,
          title: x.title,
          dueAt: x.dueAt,
          status: x.status,
          risk: riskMap.get(x.id) ?? null,
        })),
      };
    }

    case "explain_risk":
    case "explain-risk": {
      const commitmentId = (payload.commitmentId ?? payload.id) as string;
      await evaluateRisk(riskDeps, commitmentId); // ensure fresh snapshot
      return explainRisk(riskDeps, commitmentId);
    }

    case "list_related_work":
    case "list-related-work": {
      const commitmentId = (payload.commitmentId ?? payload.id) as string;
      return { relatedWork: await c.relatedWork.listByCommitment(commitmentId) };
    }

    case "propose_follow_up":
    case "propose-follow-up": {
      // AI may PROPOSE but never execute — creates a pending ActionProposal.
      const commitmentId = (payload.commitmentId ?? payload.id) as string;
      return proposeAction(
        actionDeps,
        {
          commitmentId,
          actionKey: "propose-follow-up",
          payload: {
            projectKey: payload.projectKey,
            summary: payload.summary,
            description: payload.description,
            assigneeAccountId: payload.assigneeAccountId,
            dueAt: payload.dueAt,
          } as Record<string, unknown>,
        },
        user.accountId
      );
    }

    case "prepare_customer_update":
    case "prepare-customer-update": {
      const commitmentId = (payload.commitmentId ?? payload.id) as string;
      const commitment = await getCommitment(commitmentDeps, commitmentId);
      if (!commitment) return { error: `Commitment not found: ${commitmentId}` };
      const risk = await explainRisk(riskDeps, commitmentId);
      const draft = [
        `Subject: Update on "${commitment.title}"`,
        "",
        `Dear customer,`,
        "",
        `We are writing to update you on ${commitment.title}.`,
        risk ? `Current status: ${risk.level} (${risk.reasons.length} open risk factor(s)).` : "",
        "",
        "We will follow up with a confirmed delivery date shortly.",
      ].join("\n");
      return proposeAction(
        actionDeps,
        {
          commitmentId,
          actionKey: "prepare-customer-update",
          payload: { draft },
        },
        user.accountId
      );
    }

    case "verify_delivery":
    case "verify-delivery": {
      const commitmentId = (payload.commitmentId ?? payload.id) as string;
      const commitment = await getCommitment(commitmentDeps, commitmentId);
      if (!commitment) return { error: `Commitment not found: ${commitmentId}` };
      // Policy: fulfillment requires at least one verified delivery evidence item.
      const evidence = await retrieveEvidence(evidenceDeps, commitmentId);
      const hasDelivery = evidence.some(
        (e) => e.evidenceType === "delivery" && e.verificationStatus === "verified"
      );
      return {
        commitmentId,
        verifiable: hasDelivery,
        reason: hasDelivery
          ? "Verified delivery evidence present."
          : "No verified delivery evidence — attach and verify delivery evidence before marking fulfilled.",
        evidence,
      };
    }

    default:
      throw new Error(`Unknown Rovo action: ${actionKey}`);
  }
}
