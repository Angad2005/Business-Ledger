# PromiseLedger — Code Bible

> Complete technical reference for this repository. Written so any AI (or human)
> can understand the codebase, its invariants, and diagnose issues without
> re-reading every file. Last verified against the tree on 2026-12-15.

---

## 1. What this is

**PromiseLedger 2.0** — "The Customer Promise Intelligence & Recovery Platform."
Built for Codegeist 2026 on **Atlassian Forge**.

Core idea: business promises ("we'll deliver X by date Y to customer Z") get
scattered across Jira, Confluence, chat, and people's heads. PromiseLedger
captures them as **Commitments**, attaches **Evidence**, links **Related Work**
(Jira/Confluence), computes **deterministic Risk**, detects **Promise Drift**
(reality diverging from the original promise baseline), and lets the
**PromiseKeeper** Rovo agent investigate and propose recovery — with humans
approving every consequential action.

Tagline: *Know what you promised. See what is slipping. Fix it before your
customer finds out.*

### Signature capabilities

| Capability | Description |
|---|---|
| Promise Passport | Central record per commitment: baseline, evidence, related work, drift history, risk, recovery plan, audit trail |
| Promise Drift Radar | Compares immutable promise **baseline** vs live Jira/Confluence reality — deadline deviations, blockers, owner/scope changes, stale evidence |
| Relationship Intelligence | Teamwork Graph "who can unblock this?" per commitment |
| PromiseKeeper Recovery Agent | Rovo agent + 5 skills; investigates drift, explains risk, proposes recovery plans; humans approve |
| Account Exposure Map | Which customers are most exposed to delivery risk, from recorded data only |
| MCP interoperability | `rovo:mcp` module exposes commitment tools to external AI clients (OAuth 2.1, admin-gated) |

---

## 2. Repository layout

```
Business-Ledger/
├── AGENTS.md                  # Root agent rules (always read first)
├── README.md                  # Product overview, setup, demo script
├── package.json               # npm workspaces root; context:* scripts
├── .env / .env.example        # Local env (FORGE_EMAIL, FORGE_API_TOKEN, …)
├── forge-app/                 # ★ THE Forge application (all real code)
│   ├── manifest.yml           # 755 lines — modules, entities, scopes, actions
│   ├── package.json           # @forge/api ^5, @forge/resolver, vitest
│   ├── tsconfig.json          # ES2022, commonjs, strict, outDir dist/
│   ├── src/                   # Backend TypeScript (compiled to dist/)
│   ├── static/promise-ledger-ui/  # React+TS Custom UI (Vite → dist/)
│   ├── resources/rovo/        # promise-keeper-prompt.md (agent system prompt)
│   ├── skills/                # 5 Rovo skills (Preview), one dir each
│   └── tests/                 # vitest: unit/domain, unit/application, unit/adapters, integration/jira
├── apps/forge/                # ⚠ LEGACY/early scaffold — manifest.yml is EMPTY (0 lines).
│                             #   Older flat structure (src/application, src/integrations,
│                             #   src/persistence). NOT the deployed app. Do not edit for features.
├── docs/                      # product/, architecture/, domain/, integrations/,
│                             #   security/, decisions/ (ADRs), runbooks/, testing/, context/
├── tools/context-engine/      # AI context tooling (build-context, project-map, token estimate)
├── scripts/context/           # older copies of context scripts
├── mcp-skills/promiseledger/  # Open skill docs for external MCP clients
├── .ai/context/               # Generated active-task context (gitignored-ish, regenerable)
└── node_modules/              # hoisted workspace deps
```

**Important:** `forge-app/` is the live app. `apps/forge/` is a stale scaffold
with an empty manifest — ignore it unless resurrecting an old design.

---

## 3. Architecture

Hexagonal / ports-and-adapters, modular monolith inside one Forge app.

```
React Custom UI (static/promise-ledger-ui)
        │ invoke(key, payload) via @forge/bridge
        ▼
Forge gateway: resolvers (ui-resolver) · rovo-actions (14 fns) · events (3 fns)
        │  ALL delegate to application use-cases — never duplicate logic
        ▼
application/  — use-cases per bounded context
        │  depend on ports/ interfaces only
        ▼
        ├── domain/   — pure TS: entities, lifecycle, risk rules R001–R007,
        │               drift detectors, recovery plans, audit. ZERO Atlassian imports.
        ├── ports/    — repository + gateway interfaces
        └── adapters/ — Forge Entity Store repos + Jira/Confluence/Graph/JSM clients
                        wired ONLY in src/container.ts (composition root)
```

### Hard invariants (from AGENTS.md — never violate)

1. `domain/` has **zero** `@forge/api` / Atlassian SDK imports.
2. Every resolver/action/event handler delegates to `src/application/`.
3. Storage access only inside `src/adapters/storage/` — never `@forge/api`
   storage elsewhere.
4. **Risk is deterministic** — rules engine, never the LLM.
5. Lifecycle status ≠ risk level (separate dimensions).
6. Unverified extraction results stay `candidate`/`draft` until human review.
7. `approve_action` and `execute_approved_action` are separate steps; an agent
   can never approve its own proposal (`decidedBy` must come from Forge context,
   never agent payload).
8. Fulfillment requires ≥1 **verified** `delivery` evidence item.
9. Every consequential action writes an **audit event**.
10. Authorization enforced in Forge functions, never the frontend.

---

## 4. Forge manifest (`forge-app/manifest.yml`)

Runtime `nodejs22.x`. App ID `ari:cloud:ecosystem::app/2845b1f6-…`.

### Product modules
- `jira:globalPage` → key `promise-ledger-page`, resource `promise-ledger-ui`, resolver `ui-resolver`
- `jira:issuePanel` → key `promise-ledger-issue-panel`
- `confluence:globalPage` → key `promise-ledger-confluence-page` (optional compatible product)
- UI resource: `static/promise-ledger-ui/dist`, dev tunnel port **3000**

### Storage entities (Forge Entity Store, `storage:app`)

| Entity | Key fields | Indexes |
|---|---|---|
| `commitments` | title, description, accountId, ownerAccountId, promisedBy, dueAt, status, riskLevel, evidenceIds[], relatedWorkIds[], sourceRef, sourceUrl, createdBy, version | by-account(accountId,status), by-status(status,createdBy), by-due(dueAt), by-risk(riskLevel,status), createdBy |
| `accounts` | name, domain, externalRef, tier, ownerAccountId | by-name(name,tier), name |
| `evidence` | commitmentId, source, sourceId, sourceUrl, excerpt, sourceUpdatedAt, capturedAt, evidenceType, verificationStatus | by-commitment(commitmentId,capturedAt) |
| `related-work` | commitmentId, product, sourceId, title, status, assigneeAccountId, dueAt, url, isBlocked | by-commitment(commitmentId,sourceId) |
| `risk-snapshots` | commitmentId, level, reasons[], evaluatedAt, engineVersion | by-commitment, by-evaluated |
| `action-proposals` | commitmentId, actionKey, payload, proposedBy, status, result, createdAt, decidedBy, decidedAt | by-status(status,createdAt), by-commitment |
| `audit-events` | entityType, entityId, action, actorAccountId, detail, createdAt | by-entity(entityId,createdAt), by-created(createdAt) |
| `sync-state` | integration, cursor, lastSyncedAt | by-integration |
| `commitment-baselines` | commitmentId, promisedTitle/Description, customerDeadline, scopeSummary, promisedBy, ownerAccountId, sourceRef/Url, version, capturedBy | by-commitment |
| `drift-events` | commitmentId, baselineId, kind, severity, summary, details, refs, detectedAt, resolvedAt/By | by-commitment(commitmentId,status), by-status(status,commitmentId) |
| `recovery-plans` | commitmentId, driftEventIds[], summary, steps[], status, createdBy, approvedBy/At, createdAt/updatedAt | (indexes per manifest section ~lines 253-320) |

### Functions
- `ui-resolver` → `index.uiResolver` — single Forge resolver for ALL Custom UI `invoke()` calls; dispatches by key in `dashboard.resolver.ts`.
- 14 Rovo action functions: `fn-get-commitment`, `fn-search-commitments`,
  `fn-get-account-risks`, `fn-explain-risk`, `fn-list-related-work`,
  `fn-propose-follow-up`, `fn-prepare-update`, `fn-approve-action`,
  `fn-execute-approved`, `fn-verify-delivery`, `fn-investigate-drift`,
  `fn-get-exposure`, `fn-propose-recovery`, `fn-investigate-links`.
- Event functions: `jira-issue-updated`, `jira-issue-created`, `daily-reconcile`.
- `scheduledTrigger` `nightly-reconciliation` → `daily-reconcile`, interval `day`.
- `trigger` on `avi:jira:updated:issue` and `avi:jira:created:issue`.

### Rovo agent + skills
- Agent `promise-keeper`, prompt `resource:rovo-prompt;promise-keeper-prompt.md`,
  bound to all 14 actions + 5 skills:
  `skill-identify-at-risk`, `skill-investigate-commitment`,
  `skill-prepare-customer-update`, `skill-create-follow-up`, `skill-verify-delivery`
  (dirs under `forge-app/skills/*/SKILL.md`, YAML frontmatter + markdown steps/rules).
- `rovo:mcp` `promiseledger-mcp` exposes 10 read/propose tools to external
  clients (excludes approve/execute — human-only).

### Scopes
`read:jira-work`, `read:jira-user`, `read:project:jira`, `write:jira-work`
(approved follow-ups only), `read:confluence-content.summary`,
`read:confluence-content.all`, `read:confluence-space.summary`,
`read:graph:issue:jira`, `read:graph:page:confluence`,
`read:graph:user:atlassian`, `read:confluence-user`, `storage:app`,
`read:app-system-token` (comment says "placeholder-guarded; remove if lint flags").

---

## 5. Backend source map (`forge-app/src/`)

### Entrypoints (thin Forge adapters)
- `index.ts` — wires `@forge/resolver` for every key in `RESOLVER_KEYS`,
  re-exports all action handlers + event handlers (names must match manifest
  `handler:` paths).
- `container.ts` — **composition root**; the ONLY place adapters are
  instantiated. `container(auth)` where auth is `"asApp"` or `"asUser"`.
- `entrypoints/resolvers/keys.ts` — 31 resolver keys (string constants).
  **Must mirror** `static/promise-ledger-ui/src/services/forge-bridge/keys.ts`.
- `entrypoints/resolvers/dashboard.resolver.ts` — `handleResolver(key, payload, ctx)`;
  builds all `*Deps` objects and switches on key.
- `entrypoints/rovo-actions/action-dispatcher.ts` — `runRovoAction(key, payload, ctx)`;
  same use-cases as resolvers. Accepts both `snake_case` and `kebab-case` keys.
- `entrypoints/rovo-actions/{read,write,rescue}.actions.ts` — thin wrappers;
  `approveAction`/`executeApprovedAction` take `decidedBy`/`executedBy` from
  `event.context.accountId` (never payload).
- `entrypoints/events/jira-issue.events.ts`, `scheduled-reconciliation.ts`.

### Application (use-cases — the only place business workflows live)
- `commitments/create-commitment.ts` — create/get/list/update/setStatus
- `commitments/extract-candidate.ts` — `extractCandidate`, `attachJiraWork`
- `commitments/sync-commitment.ts`, `demo/seed-demo.ts` — Acme demo scenario
- `risk/risk-service.ts` — `evaluateRisk` (persists snapshot), `explainRisk`
- `evidence/evidence-service.ts` — attach/retrieve evidence
- `accounts/account-service.ts`, `accounts/account-exposure-service.ts`
- `actions/action-service.ts` — `proposeAction` → `approveAction` →
  `executeApprovedAction` (status machine: pending→approved→executed/failed);
  `runAction` executes mutating actions (e.g. Jira issue create via gateway)
- `drift/drift-service.ts` — `captureBaseline`, `runDriftDetection`, `listDrift`, `listOpenDrift`
- `recovery/recovery-service.ts` — `generateRecoveryPlan`, `decideRecoveryPlan`,
  `listRecoveryPlans`, `investigateCommitmentRelationships`

Each use-case takes a `*Deps` object of ports — easy to unit test.

### Domain (pure, deterministic — no Atlassian imports)
- `commitments/` — `Commitment` entity; statuses: `candidate | draft | active |
  fulfilled | cancelled`; lifecycle + policy in `commitment.lifecycle.ts` /
  `commitment.policy.ts`.
- `evidence/` — `Evidence`: source `jira|confluence|jsm|manual`; type
  `promise|decision|delivery|blocker`; verification `unverified|verified|stale|rejected`.
- `related-work/` — `RelatedWork`: product `jira|confluence|jsm`, sourceId (e.g.
  `ONB-142`), status, dueAt, `isBlocked`.
- `baselines/` — `CommitmentBaseline`: immutable snapshot of the ORIGINAL
  promise (title, deadline, scope, owner, sourceRef, version).
- `risk/` — see §6.
- `drift/` — see §7.
- `recovery/` — `RecoveryPlan` (status `draft|pending_approval|approved|rejected|
  completed`) with `RecoveryStep`s: kinds `investigate|create_task|reforecast|
  customer_update`; step status `pending|proposed|approved|done|skipped`.
- `actions/` — `ActionProposal` (status `pending|approved|rejected|executed|
  failed`); `action-approval.policy.ts`: `MUTATING_ACTIONS` =
  {propose-follow-up, prepare-customer-update, execute-approved-action};
  `canDecide` = status `pending` only.
- `accounts/` — `Account` (tier `strategic|key|standard`), `account-exposure.ts`.
- `audit/` — `AuditEvent` (entityType, entityId, action, actorAccountId, detail).

### Ports (`src/ports/`)
Repository ports: commitment, account, evidence, related-work, risk(riskSnapshots),
action-proposal, audit, baseline, drift, recovery. Gateway ports: jira,
confluence, teamwork-graph, jsm.

### Adapters (`src/adapters/`)
- `storage/` — `forge-entity.ts` helpers + one repo per entity wrapping
  `@forge/api` `storage` (entity names match manifest).
- `atlassian/jira/` — `jira.client.ts` (`createJiraGateway(auth)`),
  `jira.issues.ts`, `jira.users.ts`, `jira.mapper.ts`.
- `atlassian/confluence/` — client/mapper/pages (CQL evidence search).
- `atlassian/teamwork-graph/` — `graph.client.ts` (GraphQL, read-only),
  `graph.queries.ts`, `graph.mapper.ts`.
- `atlassian/jsm/` — `jsm.adapter.ts` — **future path, not in MVP** (ADR-0002:
  Forge multi-app compatibility).
- `atlassian/atlassian-api.ts` — shared `AuthContext` = `"asApp" | "asUser"`.

### Security (`src/security/`)
- `authorization.ts` — `requireUser(ctx)` throws if no `accountId`;
  `requireAdmin(user, isAdmin)`.
- `tenant-isolation.ts` — Forge entities are per-installation; reads are
  workspace-shared by design; `assertCanMutateCommitment` is currently a TODO
  no-op (any licensed user may mutate — tighten when roles exist).
- `permission-checks.ts`, `user-context.ts`.

---

## 6. Deterministic risk engine (`domain/risk/`)

`RISK_ENGINE_VERSION = "1.0.0"`. Rules evaluated in order; ALL matching reasons
collected (not first-match). Level mapping (`levelFromReasons`):
- any R001 → `overdue`; else any `severity:"high"` → `at_risk`; else if reasons
  exist → `watch`; else `clear`.
- Precedence enum: `clear < watch < at_risk < overdue` (`RISK_PRECEDENCE`,
  `maxRisk`).

| Rule | Trigger | Severity |
|---|---|---|
| R001_overdue | dueAt passed, status not fulfilled/cancelled | high → forces `overdue` |
| R002_missingOwner | no ownerAccountId, not fulfilled/cancelled | high |
| R003_blockedWork | linked Jira work `isBlocked` | high |
| R004_workDueAfterPromise | related work dueAt > promised dueAt | high |
| R005_missingDeliveryEvidence | active commitment, no non-rejected `delivery` evidence | medium |
| R006_staleEvidence | evidence older than 30 days (`STALE_EVIDENCE_DAYS`) | low |
| R007_deadlineApproaching | ≤14 days to deadline AND unfinished/blocked work; high if ≤3 days | medium/high |

`evaluate(ctx)` in `risk-rules.ts`; `RiskContext` = {commitment, evidence,
relatedWork, now?}. `evaluateRisk` use-case persists a `risk-snapshots` row;
`explainRisk` returns latest snapshot + reasons.

## 7. Drift detectors (`domain/drift/`)

`DriftContext` = {commitment, baseline, evidence, relatedWork, now?}.
Detectors (`DRIFT_DETECTORS`):

| Detector | Kind | Severity logic |
|---|---|---|
| detectDeadlineDeviation | `deadline_deviation` | deviationDays > 7 → critical else warning |
| detectBlocker | `blocker` | always critical |
| detectOwnerChange | `owner_change` | missing owner → warning; differs from baseline → info |
| detectScopeChange | `scope_change` | title materially differs from baseline.promisedTitle (normalized) → warning |
| detectEvidenceDrift | `evidence_stale` / `decision_change` | no evidence → warning; stale >30d or rejected evidence → warning |

`DriftKind` = deadline_deviation | scope_change | owner_change | blocker |
decision_change | evidence_stale. `DriftSeverity` = info | warning | critical.
IDs generated as `drift_<ts36>_<rand>`. Dedup handled by caller via details hash.
`runDriftDetection` persists new `drift-events` and writes audit.

## 8. Key flows

- **Promise Passport** (`getPromisePassport` resolver): assembles commitment +
  baseline + evidence + related work + latest risk + drift + audit trail.
- **Risk**: `evaluateRisk` gathers evidence/work → domain rules → snapshot.
- **Actions**: agent `proposeAction` (status pending, audit) → human
  `approveAction`/`rejectActionProposal` (decidedBy = context user) →
  `executeApprovedAction` (requires status approved; runs Jira mutation; audits
  both steps; failure → status failed + error).
- **Drift**: `captureBaseline` freezes original promise → `runDriftDetection`
  runs detectors → events feed Drift Radar + recovery.
- **Recovery**: `generateRecoveryPlan` builds steps from open drift events
  (may create linked action proposals for `create_task`/`customer_update`);
  `decideRecoveryPlan` approves/rejects.
- **Extraction**: Jira issue events / manual extract → `extractCandidate`
  produces `candidate`/`draft` commitments → human review → `active`.
- **Demo seed**: `seedDemoData` resolver → `application/demo/seed-demo.ts`
  creates the Acme scenario (fixture `tests/fixtures/demo-commitment.json`:
  "Deliver revised onboarding workflow", Confluence decision + Jira `ONB-142`
  blocked, due Nov 24 vs promised Nov 20 → deadline_deviation + blocker drift →
  R003/R004 risk → recovery plan → approved Jira task → audit).

## 9. Custom UI (`static/promise-ledger-ui/`)

React 18 + TypeScript + Vite + react-router-dom (hash router) + Atlaskit
(button, tag) + `@forge/bridge`/`@forge/react`. Separate npm workspace.

- All backend calls via `services/forge-bridge/bridge.ts` `invoke(key, payload)`.
  **Never** call Forge APIs directly from the UI.
- `services/forge-bridge/keys.ts` must mirror backend `resolvers/keys.ts`.
- `src/types/index.ts` mirrors domain types — keep in sync.
- Routes (`app/routes.tsx`): `/` dashboard → `commitments`,
  `commitments/:id` (Promise Passport), `risk` (Risk Center), `drift`
  (Drift Radar), `recovery` (Recovery Queue), `actions` (Action Queue),
  `accounts`, `integrations`; plus `/issue-panel` for the Jira issue panel.
- Pages in `features/`: dashboard, commitments (+PromisePassportPage),
  risk-center, drift, recovery, action-queue, accounts, integrations,
  issue-panel. Shared `components/Layout.tsx`, `styles/app.css`.
- Build: `npm run build` (tsc + vite) → `dist/` served as Forge resource.

## 10. Rovo agent & MCP

- `resources/rovo/promise-keeper-prompt.md` — system prompt: evidence-first,
  deterministic risk, propose-don't-execute, separate approval/execution,
  respect permissions, cite sourceIds.
- `skills/*/SKILL.md` — 5 skills with tool dependencies declared in manifest.
- `mcp-skills/promiseledger/SKILL.md` — docs for external MCP clients;
  tool names like `promiseledger.search`, `promiseledger.get`, etc.
- MCP module exposes only read + propose tools — approve/execute stay in-app.

## 11. Tooling & commands

Root `package.json` (npm workspaces: `forge-app`, `forge-app/static/promise-ledger-ui`):

```bash
npm run build        # build UI then backend tsc
npm run typecheck    # tsc --noEmit both workspaces
npm test             # vitest (forge-app)
npm run dev          # tsc --watch (forge-app)
npm run deploy       # forge deploy -e development (loads .env)
npm run tunnel       # forge tunnel (loads .env)
npm run context:map / context:build -- --scope <s> --task "..." / context:verify
```

Auth: `.env` with `FORGE_EMAIL` + `FORGE_API_TOKEN` (no keychain on WSL);
`ATLASSIAN_SITE_URL`, `ATLASSIAN_API_TOKEN`/`ATLASSIAN_EMAIL` for local scripts
only — never in Forge runtime code. Runtime secrets: `forge variables:set`.

Context engine (`tools/context-engine/`): `build-project-map.mjs`,
`build-context.mjs`, `verify-context.mjs`, `estimate-tokens.mjs`,
`rank-files.mjs`, `trace-dependencies.mjs`. Config `docs/context/context-map.yml`
defines scopes: passport, risk-engine, jira, confluence, teamwork-graph, rovo,
mcp, dashboard, action-orchestration, accounts, forge-manifest, drift-radar.
Module docs in `docs/context/modules/*.md`; index `docs/context/INDEX.md`.

## 12. Tests

`forge-app/tests/` (vitest):
- `unit/domain/` — risk-engine, drift-detectors, commitment-policy
- `unit/application/` — commitments, recovery-service
- `unit/adapters/storage/` — forge-entity
- `integration/jira/` — jira-mapper
- `fixtures/demo-commitment.json` — Acme scenario

## 13. Docs map (`docs/`)

- `product/` — PRD, features, personas, user-stories, user-flows, acceptance-criteria
- `architecture/` — system-overview, data-flow, data-model, module-map, module-responsibilities, forge-deployment-model
- `domain/` — commitment-lifecycle, evidence-model, risk-rules, promise-drift, promise-passport, action-approval
- `integrations/` — jira, confluence, teamwork-graph, jsm(+roadmap), rovo-agent, rovo-mcp, mcp
- `security/` — permissions, privacy, scopes, tenant-isolation, threat-model
- `decisions/` — ADR-0001…0008 (note: numbering duplicated across pairs —
  e.g. two ADR-0001/0002/0003/0004 files exist; check titles before citing)
- `runbooks/` — demo-script (≈3-min judge demo), judge-quickstart,
  local-development, forge-deployment, operations, troubleshooting
- `testing/` — strategy; `context/` — AI context system

## 14. Known gaps / TODOs / gotchas

- `assertCanMutateCommitment` is a no-op TODO — any licensed user can mutate
  shared commitments (documented MVP policy).
- `read:app-system-token` scope marked "placeholder-guarded" in manifest.
- JSM adapter exists but is not wired into MVP flows (multi-app limitation).
- R005 logic has an odd `halfLife`/`daysBetween` pair — reads confusingly;
  verify intent before "fixing".
- Drift dedup is caller-side (details hash) — check `drift-service.ts` before
  assuming uniqueness.
- `apps/forge/` is dead scaffold (empty manifest) — don't confuse with `forge-app/`.
- ADR filenames have duplicate numbers — two ADR-0001, two ADR-0002, etc.
- Custom UI ↔ resolver key contract is stringly-typed across two `keys.ts`
  files — drift between them breaks the UI silently.
- Resolver/action handlers re-wrap errors as `new Error(message)` — stack
  traces are lost at the Forge boundary.

## 15. Diagnosing issues — quick map

| Symptom | Look at |
|---|---|
| UI blank / invoke fails | bridge keys vs `resolvers/keys.ts`; tunnel running; `dist/` rebuilt |
| Risk wrong/missing | `domain/risk/risk-rules.ts`, latest `risk-snapshots` row, `risk-service.ts` |
| Drift not detected | baseline captured? `drift-detectors.ts`, `drift-service.ts`, related-work sync |
| Action stuck pending | `action-service.ts` status machine; `decidedBy` must be real user |
| Jira/Confluence data stale | `sync-state` entity, `scheduled-reconciliation`, event triggers |
| Permission denied | `security/authorization.ts`, manifest scopes, `asUser` vs `asApp` in container |
| Agent misbehaves | `promise-keeper-prompt.md`, skill SKILL.md rules, dispatcher payload keys (snake vs kebab) |
| Deploy fails | `forge lint`, manifest.yml, empty `apps/forge` is unrelated |
