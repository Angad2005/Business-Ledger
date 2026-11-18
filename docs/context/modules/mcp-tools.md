# Module: MCP Tools

`rovo:mcp` module in `manifest.yml` exposes selected Rovo actions as MCP
tools to external AI clients.

| Tool | Backing action |
|---|---|
| search commitments | `search-commitments` |
| get passport | `get-commitment` |
| account risks | `get-account-risks` |
| explain risk | `explain-risk` |
| related work | `list-related-work` |
| propose action | `propose-follow-up` / `prepare-customer-update` |
| verify | `verify-delivery` |

- External exposure is admin-enabled per site; OAuth 2.1 consent flow.
- Open-source skill docs for clients: `mcp-skills/promiseledger/`.
- Read tools first; mutating tools always produce pending proposals, never
  direct execution.
