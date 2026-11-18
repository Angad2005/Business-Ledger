# promise-ledger-ui — Agent Instructions

React + TypeScript Custom UI for the PromiseLedger Forge app.

- All backend access goes through `src/services/forge-bridge/bridge.ts`
  (`invoke(key, payload)`). Never call Forge APIs directly.
- Resolver keys are defined in `keys.ts` and MUST match
  `forge-app/src/entrypoints/resolvers/keys.ts`.
- Shared types live in `src/types/` — keep them in sync with
  `forge-app/src/domain/`.
- Atlaskit components for UI primitives; custom CSS in `src/styles/`.
- Build output goes to `dist/` and is served by Forge as the
  `promise-ledger-ui` resource.
