# Module: Jira Adapter

Code: `forge-app/src/adapters/atlassian/jira/` + `ports/jira.gateway.ts`.

- `createJiraGateway("asUser"|"asApp")` — user-scoped for resolver paths so
  Jira permissions apply; `asApp` for triggers/reconciliation.
- `getIssue`, `searchIssues` (JQL), `createIssue` (used by approved
  follow-up actions), `extractCandidates` (deterministic promise-pattern
  extraction — MVP; candidates never auto-activate).
- `mapIssue` normalizes to `JiraIssueSnapshot`; `toRelatedWork` converts to
  the domain `RelatedWork` shape. Domain never sees raw Jira payloads.
- Events: `jira-issue-created/updated` triggers call `extractCandidate`.
