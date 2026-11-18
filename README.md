# PromiseLedger 2.0

**The Customer Promise Intelligence & Recovery Platform.**

> Know what you promised. See what is slipping. Fix it before your customer finds out.

PromiseLedger turns scattered business promises into traceable commitments —
then detects when reality diverges from the promise (**Promise Drift Radar**),
investigates organizational context (**Teamwork Graph**), and coordinates
human-approved recovery (**PromiseKeeper**, a Rovo agent).

Built for **Codegeist 2026 — Apps for Business Teams** on **Atlassian Forge**.

## Signature capabilities

| Capability | What it does |
|---|---|
| **Promise Drift Radar** | Compares the immutable promise baseline against live Jira/Confluence reality — deadline deviations, blockers, owner/scope changes, stale evidence |
| **Relationship Intelligence** | Teamwork Graph-powered "who can unblock this?" investigation per commitment |
| **PromiseKeeper Recovery Agent** | Rovo agent + skills that investigate drift, explain deterministic risk, and propose recovery plans — humans approve every consequential action |
| **Promise Passport** | Central record: original promise, evidence, related work, drift history, risk, recovery plan, audit trail |
| **Account Exposure Map** | Which customers are most exposed to delivery risk, computed only from recorded data |
| **MCP interoperability** | `rovo:mcp` exposes commitment tools to external AI clients (OAuth 2.1, admin-gated) |

## Architecture

Forge-native modular monolith, hexagonal boundaries:

```
forge-app/
├── manifest.yml              # modules, scopes, storage entities
├── src/
│   ├── index.ts              # Forge entrypoint (all handlers)
│   ├── container.ts          # composition root
│   ├── entrypoints/          # resolvers · rovo-actions · events
│   ├── application/          # use-cases (commitments, drift, recovery, risk, actions…)
│   ├── domain/               # pure rules — commitments, drift, recovery, risk, audit
│   ├── ports/                # repository + gateway interfaces
│   ├── adapters/             # Forge Entity Store + Jira/Confluence/Graph/JSM
│   └── security/             # authorization, tenant isolation
├── static/promise-ledger-ui/ # React + TypeScript Custom UI (Vite → dist/)
├── resources/rovo/           # PromiseKeeper agent prompt
└── skills/                   # Rovo skills (Preview)
docs/                         # product, architecture, domain, ADRs, context
tools/context-engine/         # AI context-window tooling
mcp-skills/promiseledger/     # open skill docs for external MCP clients
```

Business invariant: **the LLM never decides risk.** The deterministic rules
engine (R001–R007) computes risk and drift; PromiseKeeper investigates and
explains; humans approve; Forge functions execute and audit.

## Prerequisites

- Node.js ≥ 18, npm
- Forge CLI: `npm install -g @forge/cli` then `forge --version`
- A free [Atlassian Cloud Developer instance](https://developer.atlassian.com/cloud/) with Jira (+ optionally Confluence)
- An Atlassian API token for CLI auth: <https://id.atlassian.com/manage-profile/security/api-tokens>

## Environment variables & Authentication

Copy `.env.example` → `.env`. On Linux / WSL environments where a desktop keychain
is not running, the Forge CLI authenticates via `FORGE_EMAIL` and `FORGE_API_TOKEN`.

| Variable | Purpose |
|---|---|
| `FORGE_EMAIL` / `FORGE_API_TOKEN` | Forge CLI auth (deploy, tunnel, lint) |
| `ATLASSIAN_SITE_URL` | your `*.atlassian.net` developer site |
| `ATLASSIAN_API_TOKEN` / `ATLASSIAN_EMAIL` | local scripts only |
| `FORGE_APP_ID` / `FORGE_ENVIRONMENT_ID` | set after first deploy |
| `CONTEXT_BUDGET` / `CONTEXT_SCOPE` | context-engine defaults |

Load your environment variables in your terminal session before running Forge commands:

```bash
set -a; source .env; set +a
```

Or simply run the configured npm scripts which automatically load `.env`:

```bash
npm run deploy   # deploys forge-app to development
npm run tunnel   # starts forge tunnel with .env credentials
```

## Run

The app is already deployed and installed on your Jira developer site — no
re-install needed. Everyday workflow:

```bash
# Only if UI code changed — rebuild the Custom UI bundle
cd forge-app/static/promise-ledger-ui
npm install && npm run build
cd ../../..

# Start the local tunnel (live-reloads resolvers) and keep it running
cd forge-app
forge tunnel
```

Then open your Jira site and use **PromiseLedger** from the sidebar / issue
panel / Rovo chat.

> Changes to `manifest.yml`, scopes or storage entities still need a redeploy:
> `forge deploy -e development` (then `forge install -e development` only if
> the install itself changed).

### Fresh install (new environment only)

If you ever need to set up a different environment from scratch:

```bash
forge login
npm install
cd forge-app/static/promise-ledger-ui && npm install && npm run build && cd ../../..
cd forge-app && forge deploy -e development && forge install -e development
forge tunnel
```

## Showcase the demo

**Prereqs:** `forge login` done, tunnel running (`forge tunnel`), Jira site
open in the browser.

1. Jira sidebar → **PromiseLedger** → Overview → **Seed demo data** (creates
   the Acme scenario).
2. **Commitment Inbox** → open the commitment → **Promise Passport**
   (baseline, evidence, drift, recovery plan).
3. **Drift Radar** → see `deadline_deviation` + `blocker` events with
   severities.
4. **Risk Center** → rule-coded reasons (R003/R004) with engine version.
5. **Relationship Intel** → Teamwork Graph query on `ONB-142`.
6. **Recovery Queue** → generate/approve a recovery plan → **Action Queue** →
   approve → execute → Jira issue created.
7. Passport **Audit history** proves every step. Ask **PromiseKeeper** in Rovo
   chat to investigate the drift and explain the recovery plan.

That's the full ≈3-minute judge/demo script — the timed version lives in
`docs/runbooks/demo-script.md`, and a one-pager for evaluators is at
`docs/runbooks/judge-quickstart.md`.

## Everyday commands

```bash
npm run build        # build Custom UI
npm run typecheck    # tsc --noEmit (app + UI)
npm test             # vitest unit/integration tests (forge-app)
npm run dev          # forge-app tsc watch

npm run context:map                    # regenerate project map
npm run context:build -- --scope drift-radar --task "..." --budget 12000
npm run context:verify                 # validate context-map.yml
```

## Connecting Atlassian products

- **Jira** — required install product. Global page + issue panel modules.
  Scopes: `read:jira-work`, `read:jira-user`, `read:project:jira`,
  `write:jira-work` (approved follow-ups only).
- **Confluence** — optional compatible product. Global page; page evidence
  via CQL search. Read scopes only.
- **Teamwork Graph** — read-only GraphQL (`read:graph:*` scopes), powers
  relationship investigation.
- **JSM** — future adapter (`adapters/atlassian/jsm`); not in the MVP path
  (Forge multi-app compatibility limitation — see ADR-0002).
- **Rovo** — `promise-keeper` agent + 5 skills + 11 actions; `rovo:mcp`
  exposes tools to external clients (admin-enabled, OAuth 2.1).

## The Acme demo scenario

Commitment "Deliver revised onboarding workflow" → Confluence decision +
Jira `ONB-142` (blocked, due Nov 24 vs promised Nov 20) → drift events
(deadline_deviation + blocker) → PromiseKeeper recovery plan → human
approval → Jira recovery task → audit trail. See
`forge-app/tests/fixtures/demo-commitment.json`.

## Docs

`docs/` — PRD, personas, architecture, domain rules (lifecycle, evidence,
risk, drift), integration guides, security model, ADRs 0001–0007, and the
AI context system (`docs/context/`). Agent instructions: `AGENTS.md`.
