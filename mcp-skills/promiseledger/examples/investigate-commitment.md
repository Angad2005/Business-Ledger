# Example: investigate a commitment via MCP

1. `promiseledger.search` for "Acme onboarding".
2. `promiseledger.get` with the commitment id → Promise Passport.
3. `promiseledger.explain_risk` → cite R-codes and reasons.
4. Summarize: status, deadline, risk level, evidence quality, next step.
5. If action needed, `promiseledger.propose_action` and tell the user it
   awaits approval — do not claim execution.
