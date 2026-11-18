# ADR-0003: Hexagonal architecture

**Status**: accepted

`domain/` (pure rules) ← `application/` (use-cases) ← `ports/` (interfaces)
← `adapters/` (Forge storage, Jira, Confluence, Graph, JSM) ← `entrypoints/`
(resolvers, rovo actions, events).

Rationale: Atlassian API changes stay inside adapters; new products (CRM,
JSM) plug in without touching commitment logic; domain is unit-testable.
