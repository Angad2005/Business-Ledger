# Security: Scopes

Declared in `forge-app/manifest.yml` → `permissions.scopes`:

- Jira: `read:jira-work`, `read:jira-user`, `read:project:jira`,
  `write:jira-work` (only for approved follow-up creation).
- Confluence: `read:confluence-content.summary`,
  `read:confluence-content.all`, `read:confluence-space.summary`,
  `read:confluence-user`.
- Teamwork Graph: `read:graph:issue:jira`, `read:graph:page:confluence`,
  `read:graph:user:atlassian` (all read-only).
- Forge: `storage:app`.

Rules:

- Add scopes only when the feature needing them ships.
- `write:jira-work` exists solely for the approved-action path — never use
  it for reads or background sync.
- `asUser` for user-facing reads so Atlassian permissions apply;
  `asApp` only for triggers/reconciliation.
