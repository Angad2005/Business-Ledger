# ADR-0004: Custom Entity Store for persistence

**Status**: accepted

All domain records persist in Forge Custom Entity Store entities
(`commitments`, `accounts`, `evidence`, `related-work`, `risk-snapshots`,
`action-proposals`, `audit-events`, `sync-state`). No external database.

Rationale: Forge-native deployment, per-site tenant isolation, typed
attributes + indexes for dashboard queries. Revisit only if query patterns
outgrow entity storage.
