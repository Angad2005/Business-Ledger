# ADR-0002: Jira required, Confluence optional, JSM deferred

**Status**: accepted

Forge multi-app compatibility covers Jira + Confluence + Compass on a single
site (paid Marketplace listing only). JSM is not in the compatible set.

Decision: Jira is the required install product; Confluence is an optional
compatible module; JSM ships as a future adapter (`adapters/atlassian/jsm`)
validated separately before becoming a dependency.
