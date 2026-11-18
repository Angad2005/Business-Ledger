# Demo Script — PromiseLedger 2.0 (target ≤ 3:30)

One continuous Acme arc. Seed first: Overview → "Seed demo data".

| Time | Beat | Show |
|---|---|---|
| 0:00–0:20 | Problem | "The company promised Acme a workflow by Nov 20. Engineering is aiming at Nov 24. Nobody connected those facts." |
| 0:20–0:50 | Discover | Commitment Inbox → candidate from Confluence/Jira → human confirms → active. |
| 0:50–1:20 | Passport | Original promise quote, owner, deadline, evidence links, baseline card. |
| 1:20–1:55 | Drift + Risk | Drift Radar events (deadline_deviation, blocker) + Risk Center reasons R003/R004 — deterministic, rule-coded. |
| 1:55–2:25 | Relationships | Relationship Intel: Teamwork Graph query on ONB-142 → people/team connected to the work. |
| 2:25–3:00 | Recovery | Ask PromiseKeeper (Rovo) to investigate → recovery plan generated → Recovery Queue → approve → action proposals appear in Action Queue → approve → execute → Jira issue created. |
| 3:00–3:30 | Proof | Passport audit trail: proposed → approved → executed. Verify-delivery skill explains fulfillment gate. |

## Recording notes

- Use the seeded demo site; disclose it is a developer instance.
- Keep Rovo/MCP/Graph segments real — no mocked responses.
- Show `engineVersion` on risk explanations ("Engine v1.0.0").
