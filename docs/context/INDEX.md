# PromiseLedger Context Index

Hierarchical context for AI-assisted development. Levels:

1. **Repository** — root `AGENTS.md` (always loaded).
2. **Architecture** — this file + `docs/architecture/system-overview.md`.
3. **Module** — `docs/context/modules/*.md` per bounded context.
4. **Task** — generated `.ai/context/active-task.md` via
   `npm run context:build -- --scope <scope>`.

## Module map

| Module | Doc | Code root |
|---|---|---|
| Dashboard | modules/dashboard.md | `forge-app/static/promise-ledger-ui/` |
| Promise Passport | modules/promise-passport.md | `src/domain/commitments`, `src/application/commitments` |
| Risk engine | modules/risk-engine.md | `src/domain/risk`, `src/application/risk` |
| Jira adapter | modules/jira-adapter.md | `src/adapters/atlassian/jira` |
| Confluence adapter | modules/confluence-adapter.md | `src/adapters/atlassian/confluence` |
| Teamwork Graph | modules/teamwork-graph.md | `src/adapters/atlassian/teamwork-graph` |
| PromiseKeeper | modules/promise-keeper.md | `src/entrypoints/rovo-actions`, `resources/rovo`, `skills/` |
| MCP tools | modules/mcp-tools.md | `manifest.yml` `rovo:mcp` + rovo actions |
| Drift Radar & Recovery | modules/drift-radar.md | `src/domain/{baselines,drift,recovery}`, `src/application/{drift,recovery}` |
| Action orchestration | modules/action-orchestration.md | `src/domain/actions`, `src/application/actions` |

## Scopes (context-map.yml)

`passport`, `risk-engine`, `jira`, `confluence`, `teamwork-graph`, `rovo`,
`mcp`, `dashboard`, `action-orchestration`, `accounts`, `forge-manifest`,
`drift-radar`.

## Invariants (never violate)

- Domain layer has zero Atlassian/`@forge/api` imports.
- All entrypoints delegate to `src/application/` use-cases.
- Risk is deterministic; lifecycle ≠ risk.
- Candidates stay unverified until human review.
- Approve and execute are separate, audited steps.
