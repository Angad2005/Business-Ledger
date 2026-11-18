export interface GraphRelationship {
  sourceType: "issue" | "page" | "user" | "team" | "account";
  sourceId: string;
  targetType: "issue" | "page" | "user" | "team" | "account";
  targetId: string;
  relationship: string;
}

export interface TeamworkGraphGateway {
  /** Read-only Teamwork Graph queries. Returns normalized relationships. */
  relationshipsForIssue(issueKey: string): Promise<GraphRelationship[]>;
  relationshipsForPage(pageId: string): Promise<GraphRelationship[]>;
  peopleForIssue(issueKey: string): Promise<{ accountId: string; displayName?: string }[]>;
}
