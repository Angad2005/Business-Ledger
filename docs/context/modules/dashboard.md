# Module: Dashboard (Custom UI)

Code: `forge-app/static/promise-ledger-ui/`.

- React 18 + TypeScript + Vite; built to `dist/` served as Forge resource
  `promise-ledger-ui`.
- Routing: hash router — Dashboard, Commitments, Promise Passport, Risk
  Center, Action Queue, Accounts, Integrations.
- All backend calls via `src/services/forge-bridge/bridge.ts` →
  `invoke(key)` → single `ui-resolver` function → application use-cases.
- Keys must stay in sync with `forge-app/src/entrypoints/resolvers/keys.ts`.
- Shared types in `src/types/index.ts` mirror `forge-app/src/domain/`.
