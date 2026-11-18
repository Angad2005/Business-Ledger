# PromiseLedger — Repository Instructions

## 1. Product

PromiseLedger is a Customer Commitment Intelligence Platform built on Atlassian Forge.
It tracks business promises through evidence, customer associations, ownership,
deadlines, risk assessment and verifiable delivery.

## 2. Architecture

- Forge is the primary application platform (`forge-app/`).
- React + TypeScript + Atlaskit for Custom UI (`forge-app/static/promise-ledger-ui/`).
- Hexagonal architecture: `domain/` has no Atlassian dependencies; `ports/` define
  contracts; `adapters/` implement Atlassian/Forge integrations; `application/`
  holds use-cases; `entrypoints/` holds resolvers, Rovo actions and events.
- Rovo actions, MCP tools and the dashboard must all call the same application
  use-cases — never duplicate business logic in entrypoints.

## 3. Business Invariants

- Never manufacture commitment evidence.
- Unverified extraction results remain candidates (status `candidate`/`draft`).
- Commitment lifecycle and risk level are separate dimensions.
- Risk assessment must be deterministic (rules engine, not LLM).
- Every consequential action must produce an audit event.
- Fulfillment requires valid delivery evidence.
- `approve_action` and `execute_approved_action` are separate; an agent can never
  approve its own proposal.

## 4. Security

- Enforce authorization in Forge functions, never trust the frontend.
- Respect source-content permissions on Jira/Confluence data.
- Never bypass tenant boundaries; never log sensitive evidence content.
- Secrets live in Forge environment variables / `.env` locally — never commit them.

## 5. Coding Rules

- TypeScript throughout.
- Small focused modules; validate integration responses at adapter boundaries.
- Prefer existing ports/use-cases over new code paths.
- Keep domain logic free of `@forge/api` and Atlassian SDK imports.

## 6. Context Engineering

Before making a change: read relevant AGENTS.md files, `docs/context/INDEX.md`,
run `npm run context:build -- --scope <scope>`, inspect existing implementations
and tests. Generated context is a convenience, not authoritative — read original
sources when something essential is missing.

## 7. Completion Requirements

After changes: run tests, typecheck, update docs/context-map.yml if module
dependencies changed, record design decisions in `docs/decisions/`, regenerate
the project map if structure changed.
