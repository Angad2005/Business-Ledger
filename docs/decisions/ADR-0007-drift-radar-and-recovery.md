# ADR-0007: Promise Drift Radar + Recovery Plans (PromiseLedger 2.0)

**Status**: accepted

Product repositioning: commitment *rescue*, not just tracking.

New domain concepts:

- `CommitmentBaseline` — immutable snapshot of the original promise
  (title, deadline, scope, source). Captured on demand/first scan.
- `DriftEvent` — detected divergence between baseline and live Jira/
  Confluence reality: deadline_deviation, blocker, owner_change,
  scope_change, decision_change, evidence_stale. Deterministic detectors
  in `domain/drift/drift-detectors.ts`; deduped + auto-resolved.
- `RecoveryPlan` — ordered corrective steps (investigate, create_task,
  reforecast, customer_update) that materialize into the existing
  human-approved action-proposal flow on approval.

Invariants preserved: risk stays deterministic; agents propose, humans
approve; every step audited. Drift detection compares intent vs execution —
the product's innovation story.
