# Data Flow

## Read path (dashboard / Rovo / MCP — identical)

```
UI invoke(key) ──> ui-resolver ──> handleResolver
Rovo action ────> rovo action fn ─┘        │
                                           v
                              application use-case
                                           │
                        ports (repositories/gateways)
                                           │
                        adapters: Forge Entity Store / Jira / Confluence / Graph
```

## Write path (commitment creation)

```
extractCandidates(jira|confluence source)
  -> gateway.extractCandidates -> CommitmentDraft[]
  -> commitments.create (status=candidate)
  -> audit.record(commitment.created)
  -> human review in Commitment Inbox -> draft -> active
```

## Risk path

```
evaluateRisk(commitmentId)
  -> load commitment + evidence + relatedWork
  -> domain.evaluate() runs R001–R007
  -> persist risk-snapshots entity
explainRisk -> latest snapshot + human summaries
```

## Action path

```
proposeAction -> status=pending (audit)
approveAction -> status=approved, decidedBy=context.user (audit)
executeApprovedAction -> runAction (Jira createIssue / draft)
                   -> status=executed|failed (audit)
```

## Event path

```
avi:jira:created/updated:issue -> extractCandidate (best-effort)
nightly trigger -> reconcileRisks over non-terminal commitments
```
