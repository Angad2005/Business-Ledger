# Jira Integration

- Adapter: `forge-app/src/adapters/atlassian/jira/jira.client.ts`
- Port: `forge-app/src/ports/jira.gateway.ts`
- Auth: `api.asUser()` for user-initiated reads (permission-respecting),
  `api.asApp()` for triggers/reconciliation. Scopes: `read:jira-work`,
  `read:jira-user`, `read:project:jira`, `write:jira-work` (approved
  follow-up creation only).
- Surfaces: `getIssue`, `searchIssues` (JQL), `createIssue`, `extractCandidates`.
- Events: `avi:jira:created:issue`, `avi:jira:updated:issue` → candidate
  extraction (best-effort, never auto-activates).
- Related work is normalized to `RelatedWork` via `jira.mapper.ts` —
  domain code never sees raw Jira payloads.
