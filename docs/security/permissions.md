# Security: Permissions & Authorization

- All authorization is enforced in Forge functions (`src/security/` +
  resolvers/actions), never trusted from the React UI.
- `requireUser(context)` guarantees an authenticated invoking user for
  resolver paths; actions that mutate require `context.accountId`.
- Approver identity (`decidedBy`) always comes from Forge context — agents
  cannot approve their own proposals.
- Tenant isolation: Forge entities are per-installation; shared workspace
  read model for commitments; source-content access delegated to Atlassian
  permissions via `asUser`.
- Evidence excerpts capped at 500 chars; no bulk content copying.
