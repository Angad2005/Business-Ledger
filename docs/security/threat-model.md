# Threat Model (summary)

| Threat | Mitigation |
|---|---|
| Agent self-approves proposals | approve/execute split; context-derived identity |
| UI bypasses authorization | all checks in resolvers/actions server-side |
| Cross-tenant data access | Forge per-site entity isolation |
| Reading content user can't see | `asUser` for user-facing Atlassian reads |
| Prompt injection via Jira/Confluence text | extraction is deterministic; agent only narrates stored data |
| Evidence exfiltration | excerpt cap, no external sinks, admin-gated MCP |
| Secret leakage | no secrets in repo; `.env` local-only; Forge variables for runtime |
