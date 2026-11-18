import type { CommitmentRepository } from "../../ports/commitment.repository";
import type { RelatedWorkRepository } from "../../ports/related-work.repository";
import type { JiraGateway } from "../../ports/jira.gateway";
import { toRelatedWork } from "../../adapters/atlassian/jira/jira.mapper";

export interface SyncDeps {
  commitments: CommitmentRepository;
  relatedWork: RelatedWorkRepository;
  jira: JiraGateway;
}

/** Refresh related-work snapshots for a commitment from Jira. */
export async function syncRelatedWork(deps: SyncDeps, commitmentId: string): Promise<void> {
  const commitment = await deps.commitments.get(commitmentId);
  if (!commitment) return;
  const items = [];
  for (const key of commitment.relatedWorkIds) {
    const issue = await deps.jira.getIssue(key);
    if (issue) items.push(toRelatedWork(issue, commitmentId));
  }
  await deps.relatedWork.upsertMany(items);
}
