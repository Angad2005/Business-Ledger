# Rovo MCP

- Module: single `rovo:mcp` entry `promiseledger-mcp` in `manifest.yml`.
- Tools = the app's rovo action keys (search-commitments, get-commitment,
  get-account-risks, explain-risk, list-related-work, propose-follow-up,
  verify-delivery).
- External clients connect via the app's MCP endpoint with OAuth 2.1;
  a site/org admin must enable external access.
- Skill docs for clients: `mcp-skills/promiseledger/`.
- Read tools and proposal tools only — nothing executes external mutations
  without the human approval flow.
