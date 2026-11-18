# Module: Teamwork Graph

Code: `forge-app/src/adapters/atlassian/teamwork-graph/` +
`ports/teamwork-graph.gateway.ts`.

- Read-only GraphQL via `requestGraph` (`asApp`), scopes `read:graph:*`.
- `relationshipsForIssue`, `relationshipsForPage`, `peopleForIssue` return
  normalized `GraphRelationship[]`.
- Used for enrichment (Relationship Explorer UI + passport context) — never
  as the commitment database.
- GraphQL field names target the preview API; verify against current docs
  before changing queries (`graph.queries.ts`).
