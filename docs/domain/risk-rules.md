# Risk Rules (deterministic engine)

Implementation: `forge-app/src/domain/risk/risk-rules.ts` (v1.0.0).

Risk is a **separate dimension** from lifecycle. An active commitment can be
`clear`, `watch`, `at_risk` or `overdue`.

| Rule | Condition | Severity |
|---|---|---|
| R001 | dueAt passed and status not fulfilled/cancelled | → level `overdue` |
| R002 | no ownerAccountId | high |
| R003 | linked Jira work isBlocked | high |
| R004 | related work dueAt > promise dueAt | high |
| R005 | active commitment near/past due with no delivery evidence | medium |
| R006 | evidence older than 30 days | low |
| R007 | ≤14 days to deadline with unfinished/blocked work | medium/high |

## Level resolution

`overdue` if any R001; else `at_risk` if any high severity; else `watch` if any
reason; else `clear`. Precedence is fixed — see `RISK_PRECEDENCE` in
`risk.types.ts`.

## Explainability

Each reason carries `code`, `description`, `severity`, `evidenceIds`.
`explainRisk` enriches with human summaries from `risk-reasons.ts`.
PromiseKeeper may narrate these reasons but cannot alter the assessment.

## Re-evaluation

- Manual: "Re-evaluate risk" on the Promise Passport, or `evaluateRisk` action.
- Scheduled: `scheduled-reconciliation` trigger runs nightly over non-terminal
  commitments.
