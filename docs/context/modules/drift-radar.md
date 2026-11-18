# Module: Drift Radar & Recovery

Code: `src/domain/{baselines,drift,recovery}`, `src/application/{drift,recovery}`,
ports `baseline/drift/recovery.repository.ts`, storage adapters
`forge-{baseline,drift,recovery}.repository.ts`.

- Baseline captured via `captureBaseline` resolver or automatically before
  first drift scan.
- `runDriftDetection` → DriftEvents (deduped, auto-resolved).
- `generateRecoveryPlan` → RecoveryPlan with deterministic steps; on
  approval it materializes action proposals (Jira task, customer update)
  through the existing approval flow.
- Relationship investigation uses Teamwork Graph (`investigateCommitment`).
- UI: `/drift` (Drift Radar), `/recovery` (Recovery Queue), passport shows
  baseline + drift + plan sections.
- Rovo actions: `investigate-drift`, `get-customer-exposure`,
  `propose-recovery-plan`, `investigate-relationships`.
