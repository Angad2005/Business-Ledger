# Runbooks

## First-time setup

See root `README.md` — Forge CLI install, `forge login`, create app, deploy,
install on dev site, `forge tunnel`.

## Rebuild UI after changes

```bash
cd forge-app/static/promise-ledger-ui
npm run build        # outputs dist/ served by Forge
cd ../../.. && forge deploy -e development
```

## Re-evaluate all risks manually

Trigger `scheduled-reconciliation` early, or run per-commitment
"Re-evaluate risk" on the Promise Passport.

## Rotate secrets

Runtime config lives in Forge environment variables:
`forge variables:set --environment development` (see `forge variables --help`).
Local `.env` is for tooling only — never commit it.

## Debug resolver errors

`forge logs` shows function invocations; resolver errors surface in Custom UI
as the error banner. Check `docs/security/` before changing auth paths.
