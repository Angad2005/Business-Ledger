# Commitment Lifecycle

States: `candidate → draft → active → fulfilled`, with `cancelled` reachable
from candidate/draft/active and `candidate` reachable again from cancelled
(re-open via re-extraction).

Implementation: `forge-app/src/domain/commitments/commitment.lifecycle.ts`.

## Rules

- Incomplete records stay in `candidate`/`draft` — never auto-promoted.
- `draft → active` requires `title`, `accountId`, `ownerAccountId`
  (`isReadyForActivation`).
- `fulfilled` requires verified delivery evidence (enforced at the UI/policy
  layer; see `verify-delivery` skill).
- Every transition bumps `version` and writes an audit event.
- Transitions are validated by `assertTransition` — invalid moves throw.

## Extraction flow

Jira issue events and Confluence pages produce **candidates** only. A human
reviews in the Commitment Inbox, completes missing fields, and activates.
