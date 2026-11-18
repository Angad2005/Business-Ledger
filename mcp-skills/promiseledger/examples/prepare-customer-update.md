# Example: prepare a customer update via MCP

1. `promiseledger.get` for the commitment → gather verified evidence only.
2. Draft a short update: promise, status, risk, next milestone.
3. `promiseledger.propose_action` (prepare-customer-update) with the draft.
4. Report that the draft is pending approval in the Action Queue — no
   customer-facing message has been sent.
