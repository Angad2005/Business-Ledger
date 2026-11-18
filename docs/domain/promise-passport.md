# Domain: Promise Passport

See `docs/context/modules/promise-passport.md`. The passport is a *view model*
assembled by the `getPromisePassport` resolver from commitment + evidence +
relatedWork + latest risk snapshot + proposals + audit trail.

Key rule: passport data must be identical regardless of whether it is viewed
in the dashboard, by PromiseKeeper, or through MCP.
