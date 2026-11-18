# Domain: Action Approval

See `docs/context/modules/action-orchestration.md` and ADR-0006.

- Proposal lifecycle: `pending → approved|rejected → executed|failed`.
- `canDecide` allows only `pending`.
- `decidedBy`/`executedBy` come from Forge `context.accountId` — never from
  agent-supplied payloads.
- Approval and execution are separate audited steps.
