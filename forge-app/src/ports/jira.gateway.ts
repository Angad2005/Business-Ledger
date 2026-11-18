import type { RelatedWork } from "../domain/related-work/related-work.types";
import type { CommitmentDraft } from "../domain/commitments/commitment.types";

/** Normalized view of a Jira issue used by the domain layer. */
export interface JiraIssueSnapshot {
  key: string;
  summary: string;
  status: string;
  statusCategory: "new" | "indeterminate" | "done";
  assigneeAccountId?: string;
  dueAt?: string;
  projectKey: string;
  url: string;
  updatedAt?: string;
  isBlocked: boolean;
}

export interface JiraGateway {
  getIssue(key: string): Promise<JiraIssueSnapshot | null>;
  searchIssues(jql: string, maxResults?: number): Promise<JiraIssueSnapshot[]>;
  createIssue(input: {
    projectKey: string;
    summary: string;
    description?: string;
    issueType?: string;
    assigneeAccountId?: string;
    dueAt?: string;
    labels?: string[];
  }): Promise<{ key: string; url: string }>;
  /** Extract candidate commitments from issue text (deterministic patterns + optional LLM). */
  extractCandidates(issueKey: string): Promise<CommitmentDraft[]>;
}
