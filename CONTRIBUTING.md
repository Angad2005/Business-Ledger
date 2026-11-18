# Contributing

- Read `AGENTS.md` (root + `forge-app/`) before changing code.
- Domain stays Atlassian-free; adapters validate external responses.
- All entrypoints delegate to `src/application/` use-cases.
- Every mutation writes an audit event; approvals require real user context.
- Run `npm test` and `npm run typecheck` before submitting changes.
- Update `docs/context/context-map.yml` when module dependencies change.
