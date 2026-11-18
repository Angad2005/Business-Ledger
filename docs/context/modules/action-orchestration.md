# Module: Action Orchestration

Code: `forge-app/src/domain/actions/` + `src/application/actions/action-service.ts`
+ `action-proposals` entity.

## Flow

1. `proposeAction` — creates `pending` proposal (agent or UI), audits it.
2. `approveAction` — human approver (accountId from Forge context), audits it.
3. `executeApprovedAction` — only `approved` proposals run; mutations happen
   here (Jira issue creation, draft storage); audits `executed`/`failed`.

## Invariants

- Agent cannot approve its own proposals (`canDecide` + context-derived
  `decidedBy`, never agent-supplied).
- `prepare-customer-update` produces a draft stored in the proposal result —
  no message is ever sent automatically.
- Every transition writes an audit event.
