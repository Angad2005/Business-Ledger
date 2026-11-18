# Module: Risk Engine

Code: `forge-app/src/domain/risk/` (rules, types, engine) +
`forge-app/src/application/risk/risk-service.ts`.

- Pure domain: `evaluate(ctx)` runs R001–R007 and returns level + reasons.
- `RiskContext` = commitment + evidence[] + relatedWork[] + now.
- Application service persists a `RiskAssessment` snapshot per evaluation and
  provides `explainRisk` (adds human-readable summaries) and `reconcileRisks`
  (nightly sweep).
- UI: Risk Center page + passport risk panel. Rovo: `explain_risk` action.
- Never add LLM calls inside the rules; AI narration happens above this layer.
