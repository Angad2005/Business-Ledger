import type { JiraGateway, JiraIssueSnapshot } from "../../../ports/jira.gateway";
import type { CommitmentDraft } from "../../../domain/commitments/commitment.types";
import { callAtlassian, route } from "../atlassian-api";
import type { AuthContext } from "../atlassian-api";

interface JiraIssueResponse {
  key: string;
  fields: {
    summary: string;
    status: { name: string; statusCategory?: { key: string } };
    assignee?: { accountId: string } | null;
    duedate?: string | null;
    project: { key: string };
    self: string;
    updated?: string;
    description?: unknown;
    issuelinks?: { type: { name: string }; outwardIssue?: { fields?: { status?: { name?: string } } } }[];
  };
}

const BLOCKED_STATUSES = /blocked|impediment|waiting/i;

function mapStatusCategory(key?: string): JiraIssueSnapshot["statusCategory"] {
  if (key === "done") return "done";
  if (key === "new") return "new";
  return "indeterminate";
}

function mapIssue(raw: JiraIssueResponse, siteUrl?: string): JiraIssueSnapshot {
  const links = raw.fields.issuelinks ?? [];
  const isBlocked = links.some(
    (l) => /blocks/i.test(l.type?.name ?? "") || BLOCKED_STATUSES.test(l.outwardIssue?.fields?.status?.name ?? "")
  );
  const base = siteUrl?.replace(/\/$/, "") ?? "";
  return {
    key: raw.key,
    summary: raw.fields.summary,
    status: raw.fields.status.name,
    statusCategory: mapStatusCategory(raw.fields.status.statusCategory?.key),
    assigneeAccountId: raw.fields.assignee?.accountId,
    dueAt: raw.fields.duedate ?? undefined,
    projectKey: raw.fields.project.key,
    url: `${base}/browse/${raw.key}`,
    updatedAt: raw.fields.updated,
    isBlocked: isBlocked || BLOCKED_STATUSES.test(raw.fields.status.name),
  };
}

export function createJiraGateway(auth: AuthContext = "asApp"): JiraGateway {
  return {
    async getIssue(key) {
      const res = await callAtlassian<JiraIssueResponse>(
        auth,
        "jira",
        route`/rest/api/3/issue/${key}?fields=summary,status,assignee,duedate,project,issuelinks,updated`
      );
      if (res.status === 404) return null;
      if (res.status >= 400) throw new Error(`Jira getIssue ${key} failed: ${res.status}`);
      return mapIssue(res.body);
    },

    async searchIssues(jql, maxResults = 50) {
      const res = await callAtlassian<{ issues: JiraIssueResponse[] }>(
        auth,
        "jira",
        route`/rest/api/3/search/jql?jql=${encodeURIComponent(jql)}&maxResults=${maxResults}&fields=summary,status,assignee,duedate,project,issuelinks,updated`
      );
      if (res.status >= 400) throw new Error(`Jira search failed: ${res.status}`);
      return (res.body.issues ?? []).map((i) => mapIssue(i));
    },

    async createIssue(input) {
      const res = await callAtlassian<{ key: string; self: string }>(
        auth,
        "jira",
        route`/rest/api/3/issue`,
        {
          method: "POST",
          body: {
            fields: {
              project: { key: input.projectKey },
              summary: input.summary,
              description: input.description
                ? { type: "doc", version: 1, content: [{ type: "paragraph", content: [{ type: "text", text: input.description }] }] }
                : undefined,
              issuetype: { name: input.issueType ?? "Task" },
              assignee: input.assigneeAccountId ? { accountId: input.assigneeAccountId } : undefined,
              duedate: input.dueAt,
              labels: [...(input.labels ?? []), "promise-ledger"],
            },
          },
        } as never
      );
      if (res.status >= 400) throw new Error(`Jira createIssue failed: ${res.status}`);
      return { key: res.body.key, url: res.body.self };
    },

    async extractCandidates(issueKey) {
      // Deterministic MVP extraction: promise-like patterns in summary/description.
      const issue = await this.getIssue(issueKey);
      if (!issue) return [];
      const text = `${issue.summary}`;
      const drafts: CommitmentDraft[] = [];
      const promisePattern = /(?:we will|will deliver|promise[sd]? to|commit(?:ted)? to|by)\s+(.+?)(?:\s+by\s+([A-Z][a-z]+ \d{1,2}(?:,? \d{4})?))/i;
      const match = text.match(promisePattern);
      if (match) {
        drafts.push({
          title: match[1].trim(),
          description: `Extracted from Jira issue ${issue.key}`,
          ownerAccountId: issue.assigneeAccountId,
          dueAt: match[2] ? new Date(match[2]).toISOString() : issue.dueAt,
          sourceRef: `jira:${issue.key}`,
          sourceUrl: issue.url,
        });
      }
      return drafts;
    },
  };
}
