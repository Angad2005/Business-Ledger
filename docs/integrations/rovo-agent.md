# Rovo Agent + Skills

- Agent: `rovo:agent` module `promise-keeper` with prompt resource
  `resources/rovo/promise-keeper-prompt.md`.
- Skills (Preview): `forge-app/skills/*/SKILL.md`, declared as `rovo:skill`
  modules; agent picks skills by description.
- Actions: `rovo:action`-backed Forge functions in
  `src/entrypoints/rovo-actions/` — read actions plus propose/approve/execute.
- Separation: `approve_action` and `execute_approved_action` are distinct;
  approval requires the real user's accountId from Forge context.
- All actions delegate to `src/application/` — identical logic to dashboard
  and MCP.
