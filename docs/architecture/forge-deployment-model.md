# Forge Deployment Model

## Manifest summary (`forge-app/manifest.yml`)

- **Products**: `jira` required; `confluence` optional compatible.
  JSM intentionally absent (multi-app compatibility limitation).
- **Modules**: `jira:globalPage`, `jira:issuePanel`, `confluence:globalPage`
  (all Custom UI resource `promise-ledger-ui`); `function` modules for the
  resolver, 10 rovo actions, 3 triggers; `trigger` nightly reconciliation;
  `jira:issueEvent` triggers; `rovo:agent`, 5× `rovo:skill`, `rovo:mcp`.
- **Resources**: built UI (`static/promise-ledger-ui/dist`), Rovo prompt,
  skill markdown files, icon.
- **Permissions**: Jira read/write, Confluence read, `read:graph:*`,
  `storage:app`.
- **Storage**: 8 custom entities with ≤7 indexes each.

## Environments

- `development` — tunnel/dev site (`forge tunnel`, `forge deploy -e development`).
- `production` — `forge deploy` after `forge install`.
- Optional: `forge install --demo-site` provisions a seeded demo site.

## Runtime notes

- Custom UI is static; rebuild `static/promise-ledger-ui` after UI changes
  before `forge deploy`/`tunnel` picks it up.
- Resolver/action handlers are bundled by Forge from `src/index.ts` exports.
- Secrets: `forge variables:set` for runtime config; `.env` is local tooling
  only (context engine, scripts) — never shipped to Forge runtime.
