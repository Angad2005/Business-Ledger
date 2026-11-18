# forge-app — Agent Instructions

This directory is the Atlassian Forge application. Read the root `AGENTS.md` first.

## Layout

- `manifest.yml` — all modules, scopes, storage entities. Add scopes only when the
  feature that needs them is implemented.
- `src/entrypoints/` — thin adapters from Forge into the application layer.
  - `resolvers/` — Custom UI `invoke()` handlers (via `@forge/resolver`).
  - `rovo-actions/` — `rovo:action` function handlers.
  - `events/` — Jira triggers and scheduled triggers.
- `src/application/` — use-cases; the ONLY place business workflows live.
- `src/domain/` — entities, lifecycle, deterministic risk engine. No Atlassian imports.
- `src/ports/` — repository and gateway interfaces.
- `src/adapters/` — Forge storage repositories and Jira/Confluence/Graph/JSM clients.
- `src/security/` — authorization and tenant isolation helpers.
- `static/promise-ledger-ui/` — React Custom UI (separate package).

## Rules specific to this app

- Every resolver/action/event handler must delegate to `src/application/`.
- Wrap storage access in `src/adapters/storage/`; never call `@forge/api` storage
  outside adapters.
- Custom UI calls resolvers by string key — keep keys in
  `src/entrypoints/resolvers/keys.ts` and mirrored in the UI bridge.
