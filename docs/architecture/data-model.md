# Data Model

Forge Custom Entity Store entities (see `forge-app/manifest.yml`):

| Entity | Purpose | Key indexes |
|---|---|---|
| `commitments` | The business promise | by-account, by-status, by-due, by-risk |
| `accounts` | Customer/business account | by-name |
| `evidence` | References to Jira/Confluence/JSM/manual sources | by-commitment |
| `related-work` | Linked work items (normalized) | by-commitment |
| `risk-snapshots` | Point-in-time deterministic assessments | by-commitment, by-evaluated |
| `action-proposals` | Agent-proposed actions pending approval | by-status, by-commitment |
| `audit-events` | Immutable history | by-entity, by-created |
| `sync-state` | Integration cursors | by-integration |

Max 7 custom indexes per entity — respected.

## Core contracts

- `Commitment` — see `forge-app/src/domain/commitments/commitment.types.ts`.
  Status: `candidate | draft | active | fulfilled | cancelled`.
- `Evidence` — source pointer (`sourceId` + `sourceUrl`), minimal excerpt,
  `evidenceType` (promise/decision/delivery/blocker), `verificationStatus`.
- `RiskAssessment` — level (`clear|watch|at_risk|overdue`) + coded reasons.
- `RelatedWork` — normalized Jira/Confluence item linked to a commitment.
- `ActionProposal` — pending → approved/rejected → executed/failed.
- `AuditEvent` — entityType, entityId, action, actorAccountId, detail.

Design rule: PromiseLedger stores commitment *intelligence*, not copies of
Atlassian content. Evidence keeps pointers + short excerpts only.
