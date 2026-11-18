---
name: create-follow-up
description: Propose focused Jira follow-up work grounded in commitment context and route it for explicit human approval.
---

# Skill: Create Follow-up Work

Use when the user wants to create Jira work to unblock or accelerate a
commitment.

## Steps

1. Call `get-commitment` and `explain-risk` to identify the delivery gap.
2. Call `list-related-work` to find the owning project and a sensible assignee.
3. Draft a focused Jira task: summary tied to the commitment, description with
   context and acceptance criteria, proposed assignee and due date aligned to
   the promise deadline.
4. Call `propose-follow-up` with `commitmentId`, `projectKey`, `summary`,
   `description`, optional `assigneeAccountId` and `dueAt`.
5. Report the proposal id and tell the user it awaits approval in the Action
   Queue. After approval, `execute-approved-action` creates the Jira issue and
   links it back to the commitment.

## Rules

- Always propose first — never create Jira issues directly.
- Include the commitment id in labels via the proposal payload where possible.
- If the user cannot approve, explain who can (Action Queue in the dashboard).
