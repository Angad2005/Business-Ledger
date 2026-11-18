import type { JiraIssueSnapshot } from "../../../ports/jira.gateway";
import type { RelatedWork } from "../../../domain/related-work/related-work.types";

export function toRelatedWork(issue: JiraIssueSnapshot, commitmentId: string): RelatedWork {
  return {
    id: `${commitmentId}:${issue.key}`,
    commitmentId,
    product: "jira",
    sourceId: issue.key,
    title: issue.summary,
    status: issue.status,
    assigneeAccountId: issue.assigneeAccountId,
    dueAt: issue.dueAt,
    url: issue.url,
    isBlocked: issue.isBlocked,
    updatedAtSource: issue.updatedAt,
  };
}
