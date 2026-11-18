import { forgeCommitmentRepository } from "./adapters/storage/forge-commitment.repository";
import { forgeAccountRepository } from "./adapters/storage/forge-account.repository";
import { forgeEvidenceRepository } from "./adapters/storage/forge-evidence.repository";
import { forgeRelatedWorkRepository } from "./adapters/storage/forge-related-work.repository";
import { forgeRiskSnapshotRepository } from "./adapters/storage/forge-risk.repository";
import { forgeActionProposalRepository } from "./adapters/storage/forge-action-proposal.repository";
import { forgeAuditRepository } from "./adapters/storage/forge-audit.repository";
import { forgeBaselineRepository } from "./adapters/storage/forge-baseline.repository";
import { forgeDriftRepository } from "./adapters/storage/forge-drift.repository";
import { forgeRecoveryRepository } from "./adapters/storage/forge-recovery.repository";
import { createJiraGateway } from "./adapters/atlassian/jira/jira.client";
import { createConfluenceGateway } from "./adapters/atlassian/confluence/confluence.client";
import { createTeamworkGraphGateway } from "./adapters/atlassian/teamwork-graph/graph.client";
import { createJsmGateway } from "./adapters/atlassian/jsm/jsm.adapter";
import type { AuthContext } from "./adapters/atlassian/atlassian-api";

/**
 * Composition root — the ONLY place adapters are wired to ports.
 * All entrypoints use `container()`; nothing else should construct adapters.
 */
export function container(auth: AuthContext = "asApp") {
  return {
    commitments: forgeCommitmentRepository,
    accounts: forgeAccountRepository,
    evidence: forgeEvidenceRepository,
    relatedWork: forgeRelatedWorkRepository,
    riskSnapshots: forgeRiskSnapshotRepository,
    proposals: forgeActionProposalRepository,
    audit: forgeAuditRepository,
    baselines: forgeBaselineRepository,
    drift: forgeDriftRepository,
    recovery: forgeRecoveryRepository,
    jira: createJiraGateway(auth),
    confluence: createConfluenceGateway(auth),
    graph: createTeamworkGraphGateway(),
    jsm: createJsmGateway(auth),
  };
}

export type Container = ReturnType<typeof container>;
