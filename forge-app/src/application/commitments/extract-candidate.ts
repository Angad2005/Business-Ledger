import type { Commitment } from "../../domain/commitments/commitment.types";
import type { CommitmentRepository } from "../../ports/commitment.repository";
import type { JiraGateway } from "../../ports/jira.gateway";
import type { ConfluenceGateway } from "../../ports/confluence.gateway";
import type { AuditRepository } from "../../ports/audit.repository";
import type { EvidenceRepository } from "../../ports/evidence.repository";
import type { CommitmentDeps } from "../commitments/create-commitment";
import { createCommitment } from "../commitments/create-commitment";

export interface ExtractionDeps extends CommitmentDeps {
  jira: JiraGateway;
  confluence: ConfluenceGateway;
}

/**
 * Extract candidate commitments from a Jira issue or Confluence page.
 * Candidates are NEVER auto-activated — they enter the review queue.
 */
export async function extractCandidate(
  deps: ExtractionDeps,
  source: { kind: "jira" | "confluence"; id: string },
  actorAccountId: string
): Promise<Commitment[]> {
  const drafts =
    source.kind === "jira"
      ? await deps.jira.extractCandidates(source.id)
      : await deps.confluence.extractCandidates(source.id);

  const created: Commitment[] = [];
  for (const draft of drafts) {
    created.push(await createCommitment(deps, draft, actorAccountId));
  }
  await deps.audit.record({
    entityType: "integration",
    entityId: `${source.kind}:${source.id}`,
    action: "candidate.extracted",
    actorAccountId,
    detail: { count: created.length },
  });
  return created;
}

/** Attach a Jira issue as related work + evidence to a commitment. */
export async function attachJiraWork(
  deps: ExtractionDeps,
  commitmentId: string,
  issueKey: string,
  actorAccountId: string
): Promise<void> {
  const issue = await deps.jira.getIssue(issueKey);
  if (!issue) throw new Error(`Jira issue not found: ${issueKey}`);

  const commitment = await deps.commitments.get(commitmentId);
  if (!commitment) throw new Error(`Commitment not found: ${commitmentId}`);

  await deps.evidence.create({
    commitmentId,
    source: "jira",
    sourceId: issue.key,
    sourceUrl: issue.url,
    excerpt: issue.summary,
    sourceUpdatedAt: issue.updatedAt,
    evidenceType: "promise",
    verificationStatus: "unverified",
  });

  await deps.commitments.update(
    commitmentId,
    {
      relatedWorkIds: [...new Set([...commitment.relatedWorkIds, issue.key])],
      evidenceIds: [...new Set([...commitment.evidenceIds])],
    },
    actorAccountId
  );
}
