# Testing

## Layers

| Layer | Location | Covers |
|---|---|---|
| Domain unit | `forge-app/tests/unit/domain/` | risk rules, lifecycle, policies |
| Application unit | `forge-app/tests/unit/application/` | use-cases with in-memory deps |
| Integration | `forge-app/tests/integration/` | adapter mapping (fixtures) |
| Fixtures | `forge-app/tests/fixtures/` | demo commitment/Jira/Confluence data |

## Commands

```bash
cd forge-app
npm test            # vitest
npm run typecheck   # tsc --noEmit
```

## Notes

- Domain tests run without Forge — pure TypeScript.
- Storage/Jira/Confluence adapter tests use fixtures; live API tests are
  manual against the dev site (they need real credentials).
- UI has no test runner yet; verify via `forge tunnel` walkthrough.
