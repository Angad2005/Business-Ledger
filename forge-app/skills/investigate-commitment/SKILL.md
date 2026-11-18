---
name: investigate-commitment
description: Investigate a commitment through its passport, evidence, linked work, risk explanations, and relationship context.
---

# Skill: Investigate a Commitment

Use when the user asks why a commitment is at risk or wants the full story.

## Steps

1. Call `get-commitment` with the commitment id (or `search-commitments` first
   if only a title/account was given).
2. Review the evidence list — note `verificationStatus` for each item.
3. Call `list-related-work` to inspect linked Jira/Confluence work, statuses,
   assignees and due dates.
4. Call `explain-risk` and map each reason to the underlying evidence/work item.
5. Use `investigate-drift` for baseline changes, `get-customer-exposure` for
   account exposure, and `investigate-relationships` for graph data. For MCP-only
   flows, note the limitation rather than guessing relationships.
6. Produce an investigation report: status, deadline, risk level + reasons,
   evidence quality, work progress, and recommended actions.

## Rules

- Distinguish verified vs unverified evidence explicitly.
- Never claim work is "on track" without a linked work item or verified
  delivery evidence.
