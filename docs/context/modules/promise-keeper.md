# Module: PromiseKeeper (Rovo)

- Agent prompt: `forge-app/resources/rovo/promise-keeper-prompt.md`
  (declared as `rovo:agent` in manifest).
- Skills (Preview): `forge-app/skills/*/SKILL.md` — identify-at-risk,
  investigate-commitment, prepare-customer-update, create-follow-up,
  verify-delivery.
- Actions: `forge-app/src/entrypoints/rovo-actions/` — read actions
  (get/search/risks/explain/related-work) and write actions
  (propose/prepare/verify + approve/execute handlers).
- Invariant: actions call the same `src/application/` use-cases as the
  dashboard. Approval requires the invoking user's accountId from Forge
  context; execution is a separate step.
- MCP: the read + propose actions are also exposed via `rovo:mcp`.
