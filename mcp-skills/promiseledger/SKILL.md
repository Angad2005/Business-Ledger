# PromiseLedger MCP Skill

PromiseLedger exposes customer-commitment intelligence over Atlassian Rovo MCP.
Use these tools when a user asks about business promises, delivery risk,
evidence or follow-up actions.

## Tools

- `promiseledger.search` — search commitments by text/status.
- `promiseledger.get` — full Promise Passport (commitment + evidence +
  related work + risk + audit).
- `promiseledger.risks` — commitments ranked by deterministic risk.
- `promiseledger.explain_risk` — rule-coded reasons (R001–R007).
- `promiseledger.propose_action` — create a pending action proposal
  (follow-up Jira task, customer update draft). Never executes directly.
- `promiseledger.verify` — re-evaluate delivery evidence and risk.

## Rules for clients

- Risk levels come from the deterministic engine; report them verbatim.
- Mutating tools create proposals only — tell the user to approve in the
  PromiseLedger Action Queue.
- Cite evidence sourceIds/URLs when making claims.
