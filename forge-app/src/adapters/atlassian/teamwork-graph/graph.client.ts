import type {
  TeamworkGraphGateway,
  GraphRelationship,
} from "../../../ports/teamwork-graph.gateway";
import { callAtlassian, route } from "../atlassian-api";

/**
 * Teamwork Graph adapter — read-only enrichment.
 * GraphQL endpoint via Forge `api.asApp()` with read:graph:* scopes.
 * Field names follow the Teamwork Graph schema; adjust `graph.queries.ts`
 * if Atlassian updates the preview API.
 */
export const ISSUE_RELATIONS_QUERY = `
  query IssueRelations($issueId: ID!) {
    issue(id: $issueId) {
      id
      relationships {
        type
        target { __typename id }
      }
    }
  }
`;

export const PAGE_RELATIONS_QUERY = `
  query PageRelations($pageId: ID!) {
    page(id: $pageId) {
      id
      relationships {
        type
        target { __typename id }
      }
    }
  }
`;

interface GraphNode {
  __typename?: string;
  id: string;
}

interface GraphResponse {
  data?: {
    issue?: { id: string; relationships?: { type: string; target: GraphNode }[] };
    page?: { id: string; relationships?: { type: string; target: GraphNode }[] };
  };
  errors?: { message: string }[];
}

export function typenameToType(t?: string): GraphRelationship["sourceType"] {
  switch (t) {
    case "Issue": return "issue";
    case "Page": return "page";
    case "User": return "user";
    case "Team": return "team";
    default: return "account";
  }
}

async function runGraphQuery<T>(query: string, variables: Record<string, string>): Promise<T | null> {
  const res = await callAtlassian<T>(
    "asApp",
    "graph",
    route`/gateway/api/graphql`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query, variables }),
    }
  );
  if (res.status >= 400) return null;
  return res.body;
}

export const graphClient = {
  run: runGraphQuery,
};

export const graphQueries = {
  ISSUE_RELATIONS_QUERY,
  PAGE_RELATIONS_QUERY,
};

function mapRelationships(
  rootType: "issue" | "page",
  rootId: string,
  rels: { type: string; target: GraphNode }[] | undefined
): GraphRelationship[] {
  return (rels ?? []).map((r) => ({
    sourceType: rootType,
    sourceId: rootId,
    targetType: typenameToType(r.target?.__typename),
    targetId: r.target?.id ?? "",
    relationship: r.type,
  }));
}

export function createTeamworkGraphGateway(): TeamworkGraphGateway {
  return {
    async relationshipsForIssue(issueKey) {
      const data = await runGraphQuery<GraphResponse>(ISSUE_RELATIONS_QUERY, { issueId: issueKey });
      return mapRelationships("issue", issueKey, data?.data?.issue?.relationships);
    },

    async relationshipsForPage(pageId) {
      const data = await runGraphQuery<GraphResponse>(PAGE_RELATIONS_QUERY, { pageId });
      return mapRelationships("page", pageId, data?.data?.page?.relationships);
    },

    async peopleForIssue(issueKey) {
      const rels = await this.relationshipsForIssue(issueKey);
      return rels
        .filter((r) => r.targetType === "user")
        .map((r) => ({ accountId: r.targetId }));
    },
  };
}
