# Security: Privacy

- PromiseLedger stores pointers + minimal excerpts, not document copies.
- Customer-confidential content stays in Jira/Confluence under its own ACLs.
- Logs must never contain evidence excerpts or customer content — log ids
  and codes only.
- No external data transmission beyond Atlassian APIs and the Forge runtime.
- MCP exposure is admin-gated; external clients get OAuth 2.1 consent flow.
