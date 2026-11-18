# Confluence Integration

- Adapter: `forge-app/src/adapters/atlassian/confluence/confluence.client.ts`
- Port: `forge-app/src/ports/confluence.gateway.ts`
- Auth: `asUser`/`asApp` via `requestConfluence`.
- Scopes: `read:confluence-content.summary`, `read:confluence-content.all`,
  `read:confluence-space.summary`.
- Surfaces: `getPage` (storage format), `searchPages` (CQL via
  `/wiki/rest/api/content/search`), `extractCandidates`.
- Evidence captures page id/url + ≤500-char excerpt; full content stays in
  Confluence under its own permissions.
