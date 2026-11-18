# Teamwork Graph Integration

- Adapter: `forge-app/src/adapters/atlassian/teamwork-graph/graph.client.ts`
- Port: `forge-app/src/ports/teamwork-graph.gateway.ts`
- Read-only GraphQL via `requestGraph` (`asApp`).
- Scopes: `read:graph:issue:jira`, `read:graph:page:confluence`,
  `read:graph:user:atlassian`.
- Surfaces: `relationshipsForIssue`, `relationshipsForPage`,
  `peopleForIssue` → normalized `GraphRelationship[]`.
- Purpose: organizational enrichment (who owns what, which teams/decisions
  connect) shown in the Relationship Explorer and available to PromiseKeeper
  context. Graph is enrichment, never the system of record.
- Note: preview API — query shapes in `graph.queries.ts` may need updating.
