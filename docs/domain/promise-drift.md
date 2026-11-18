# Domain: Promise Drift

Promise Drift Radar answers: *has reality diverged from what we promised?*

## Concepts

- **CommitmentBaseline** (`domain/baselines/`) — immutable capture of the
  original promise: title, customer deadline, scope, source evidence.
- **DriftEvent** (`domain/drift/`) — one detected divergence with kind,
  severity (info/warning/critical), summary, structured details, refs.

## Detectors (deterministic, `drift-detectors.ts`)

| Detector | Signal |
|---|---|
| deadline_deviation | linked work dueAt > customer deadline |
| blocker | linked work isBlocked |
| owner_change | owner removed or differs from baseline |
| scope_change | title changed materially vs baseline |
| evidence_stale / decision_change | stale or rejected evidence |

## Service (`application/drift/drift-service.ts`)

- `captureBaseline` — snapshot promise state (idempotent unless forced).
- `runDriftDetection` — run detectors, persist new events (dedup by
  kind+summary), auto-resolve cleared events, audit.
- `listDrift` / `listOpenDrift` — passport + radar queries.

Drift is computed, not stored truth: re-run detection after sync/events to
refresh. The radar UI (`/drift`) shows all open events portfolio-wide.
