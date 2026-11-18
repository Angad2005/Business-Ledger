---
name: verify-delivery
description: Assess linked work and verified delivery evidence before recommending a human fulfillment decision.
---

# Skill: Verify Delivery

Use when the user believes a commitment has been delivered, or asks whether it
can be marked fulfilled.

## Steps

1. Call `get-commitment` to retrieve the Promise Passport and current status.
2. Call `list-related-work` — check that all linked work items are done/closed.
3. Review evidence: is there `delivery`-type evidence with `verified` status?
   If not, request it from the user.
4. Call `verify-delivery` to re-run risk evaluation.
5. If verification passes (work complete + verified delivery evidence), tell
   the user they can mark the commitment `fulfilled` in the dashboard —
   fulfillment is a deliberate human lifecycle transition, not automatic.

## Rules

- Never mark a commitment fulfilled yourself.
- Missing delivery evidence is a blocker, not a formality.
