# ADR-0001: Forge-native application

**Status**: accepted

PromiseLedger is built entirely on Atlassian Forge — no separate backend.
Rationale: Codegeist requires Forge; Forge provides auth, storage, triggers,
Rovo and MCP primitives that would otherwise be rebuilt.

Consequences: constrained runtime (no long-lived processes, no arbitrary
npm native deps), storage via Custom Entity Store, deployment via Forge CLI.
