# Module Map

```
forge-app/src/
├── index.ts                  # Forge entrypoint: exports all handlers
├── container.ts              # Composition root (ports <- adapters)
├── entrypoints/
│   ├── resolvers/            # Custom UI invoke() dispatch (keys.ts shared w/ UI)
│   ├── rovo-actions/         # read.actions.ts / write.actions.ts
│   └── events/               # jira-issue events, scheduled reconciliation
├── application/              # use-cases (commitments, accounts, evidence,
│                             #   risk, actions) — business workflows only
├── domain/                   # entities + rules; NO Atlassian imports
│   ├── commitments/  accounts/  evidence/  related-work/
│   ├── risk/                 # deterministic rules engine R001–R007
│   ├── actions/              # proposals + approval policy
│   └── audit/
├── ports/                    # repository + gateway interfaces
├── adapters/
│   ├── storage/              # Forge Custom Entity Store repositories
│   └── atlassian/            # jira/ confluence/ teamwork-graph/ jsm/
├── security/                 # authorization, tenant isolation, user context
└── shared/                   # errors, logging, validation, types

forge-app/static/promise-ledger-ui/   # React Custom UI (Vite build -> dist/)
forge-app/resources/rovo/             # PromiseKeeper agent prompt
forge-app/skills/                     # Rovo skills (Preview)
docs/                                 # product, architecture, domain,
                                      # integrations, security, decisions, context
tools/context-engine/                 # context-window engineering scripts
.ai/context/                          # generated task context
```
