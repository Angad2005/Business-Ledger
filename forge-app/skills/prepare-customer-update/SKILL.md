---
name: prepare-customer-update
description: Draft a customer-facing commitment update from verified evidence and submit it as a pending proposal for human approval.
---

# Skill: Prepare Customer Update

Use when the user wants a customer-facing status update for a commitment.

## Steps

1. Call `get-commitment` to retrieve the Promise Passport.
2. Call `explain-risk` for the current risk state.
3. Call `list-related-work` to ground progress claims in actual Jira status.
4. Draft the update: what was promised, current status, what is on track,
   what is at risk, and the next milestone — only claims supported by
   verified evidence.
5. Call `prepare-customer-update` with the draft to create a pending proposal.
6. Tell the user the draft is in the Action Queue awaiting approval — no
   customer message has been sent.

## Rules

- No invented dates, owners or progress percentages.
- Flag anything based on unverified evidence as "pending confirmation".
- The update is a proposal; execution requires human approval.
