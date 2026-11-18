# Judge Quick Start

1. Install the app from the installation link on your Atlassian site
   (Jira required; Confluence optional).
2. Open **PromiseLedger** in the Jira sidebar (global page).
3. Click **Seed demo data** on Overview to create the Acme scenario
   (account, commitment, evidence, blocked work, risk snapshot).
4. Walk the arc: Commitment Inbox → Promise Passport → Drift Radar →
   Risk Center → Relationship Intel → Recovery Queue → Action Queue.
5. Optional: ask **PromiseKeeper** in Rovo chat to investigate the
   at-risk commitment and propose recovery.
6. MCP tools are exposed via `rovo:mcp` — see `mcp-skills/promiseledger/`
   for the tool list and OAuth 2.1 connection notes.

All data lives in Forge Custom Entity Store per-site; nothing leaves your
Atlassian tenant except standard Forge/Atlassian API calls.
