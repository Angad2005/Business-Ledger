# JSM Roadmap (future adapter)

Jira Service Management is intentionally NOT part of the MVP.

## Why

Forge multi-app compatibility currently supports Jira, Confluence and
Compass on a single site — JSM is not in that set. A multi-product app
cannot declare JSM alongside Jira/Confluence today.

## When validated, JSM would add

- Customer request/organization context for service commitments.
- Request status + participants as evidence/related work.
- `EvidenceSource: "jsm"` is already in the domain types.

## Path

1. Confirm JSM API access model under the app's installation type.
2. Implement `adapters/atlassian/jsm/jsm.adapter.ts` against `JsmGateway`.
3. Add scopes + manifest module only after install model is proven.
