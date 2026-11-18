# System Overview

PromiseLedger is a Forge-native Customer Commitment Intelligence Platform.

## Subsystems

```
Business UX (React Custom UI)          Rovo (PromiseKeeper agent + skills)
        |                                        |
        +----------------+-----------------------+
                         v
              Forge gateway: resolvers / rovo-actions / events
                         |
              Application layer (use-cases)
                         |
        +----------------+------------------+
        v                                   v
   Domain (commitments, evidence,      Ports (repositories, gateways)
   risk rules, actions, audit)              |
                                    +-------+--------+
                                    v                v
                              Forge Entity Store   Atlassian adapters
                              (custom entities)    (Jira, Confluence,
                                                   Teamwork Graph, JSM*)
```

*JSM is a future adapter — not in the MVP path.

## Key flows

- **Promise Passport**: commitment + evidence + related work + latest risk
  snapshot + audit trail, assembled by `getPromisePassport` resolver.
- **Risk**: `evaluateRisk` gathers evidence/work and runs deterministic rules
  R001–R007; snapshots persist to `risk-snapshots` entity.
- **Actions**: agent proposes → human approves (Action Queue) →
  `executeApprovedAction` runs the mutation (e.g. Jira issue creation) and
  audits both steps.
- **Extraction**: Jira issue events / manual extract → deterministic candidate
  drafts → human review → activation.

## Products

- Jira: required install product; global page + issue panel.
- Confluence: optional compatible product; global page.
- JSM: future adapter only.
