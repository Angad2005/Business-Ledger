# Acceptance Criteria

## Promise Passport
- Given a commitment, when opened, then passport shows status, owner, account,
  deadline, evidence, related work, latest risk assessment and audit trail.

## Risk engine
- Given a commitment past due and unfulfilled, when risk is evaluated, then
  level = overdue with reason R001.
- Given blocked linked Jira work, when evaluated, then level ≥ at_risk with R003.

## Lifecycle
- Candidate extraction never auto-activates; activation requires title,
  accountId, ownerAccountId.

## Actions
- Agent-proposed actions stay pending until a human approves; execution only
  runs on approved proposals; both steps produce audit events.

## Integrations
- Jira issue events produce candidates; Confluence pages produce evidence
  with source links; Graph queries return normalized relationships.

## Security
- Unauthenticated resolver calls are rejected; agents cannot approve their
  own proposals; `asUser` used for permission-sensitive reads.
