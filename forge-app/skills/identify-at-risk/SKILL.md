---
name: identify-at-risk
description: Identify overdue and at-risk commitments, explain deterministic risk reasons, and summarize practical next steps.
---

# Skill: Identify At-Risk Commitments

Use when the user asks which commitments are at risk, overdue, or need attention.

## Steps

1. Call `get-account-risks` (with `accountId` if the user named an account,
   otherwise omit it for the whole portfolio).
2. Rank results by risk level: `overdue` > `at_risk` > `watch`.
3. For the top 3–5, call `explain-risk` to retrieve the deterministic reasons.
4. Optionally call `get-commitment` for the highest-risk item to include the
   Promise Passport summary.
5. Produce a summary: commitment, account, deadline, risk level, top reasons,
   and a recommended next step for each.

## Rules

- Report the rules-engine level verbatim; do not adjust it.
- Cite rule codes (R001–R007) when explaining causes.
- If no at-risk commitments exist, say so clearly.
