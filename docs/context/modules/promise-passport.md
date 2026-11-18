# Promise Passport

The Promise Passport is the central record of one commitment: everything the
business needs to answer "what did we promise, to whom, by when, and will we
keep it?"

## Contents (assembled by `getPromisePassport` resolver)

- Commitment fields + lifecycle status
- Evidence list with verification status
- Related work (normalized Jira/Confluence items)
- Latest deterministic risk assessment + reasons
- Action proposals for this commitment
- Audit history

## UI

`/commitments/:id` in the Custom UI (`PromisePassportPage.tsx`): status
transitions, risk re-evaluation, evidence/work/audit display.

## Data rule

Passport reads through application use-cases and repositories only — same
data Rovo and MCP see. No UI-only business logic.
