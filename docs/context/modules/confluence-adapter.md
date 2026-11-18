# Module: Confluence Adapter

Code: `forge-app/src/adapters/atlassian/confluence/` +
`ports/confluence.gateway.ts`.

- `getPage`, `searchPages` (CQL via `/wiki/rest/api/content/search`),
  `extractCandidates` (sentence-level promise patterns over page excerpt).
- Pages become evidence (`source: "confluence"`) with page URL preserved.
- Excerpts truncated to `MAX_EXCERPT_LENGTH` — never copy whole pages.
