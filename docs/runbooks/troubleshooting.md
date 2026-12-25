# Troubleshooting

## PromiseLedger remains on “Loading…”

Check the layers in this order:

1. **The UI server:** during local development, run `npm run ui:dev` from the
   repository root and verify `http://localhost:3000/` responds. The Forge
   manifest tunnel port and Vite server port must stay aligned.
2. **The tunnel:** in a second terminal run `npm run tunnel`. Keep it running
   and confirm the Forge CLI reports a connected tunnel without resolver or
   manifest errors.
3. **The correct environment and site:** the script tunnels the `development`
   environment. Open the Jira site on which that app/environment is installed,
   not a different site or production installation.
4. **Deployment and installation:** run `npm run deploy` after code or manifest
   changes. If scopes, product modules, or storage definitions changed, upgrade
   the existing installation and have a site administrator approve new scopes.
5. **Browser diagnostics:** inspect the Jira iframe's browser console and
   network errors. Do not share HAR files or logs until credentials, cookies,
   user identifiers, and customer data have been removed.

The dashboard's first resolver reads Forge storage and does not call Jira.
Therefore a working dashboard confirms UI-to-resolver/storage flow, not Jira
REST access. To test the Jira adapter, use **Commitment Inbox** to extract from
a known, accessible issue such as `jira PROJECT-123`. The adapter uses
`api.asUser().requestJira`, so both the app's granted Forge scopes and the
invoking user's Jira project permissions apply.

`FORGE_EMAIL` and `FORGE_API_TOKEN` authenticate local Forge CLI commands.
`ATLASSIAN_EMAIL` and `ATLASSIAN_API_TOKEN` are for local scripts only; the
Forge app does not use them at runtime. Do not add tokens to frontend code or
commit them.

## Tunnel works but Jira actions fail

- Confirm the app is installed in the same site/environment where the tunnel
  runs.
- Confirm the current user can browse the Jira project and issue.
- Check the Forge app scopes in `forge-app/manifest.yml`; after changing scopes,
  deploy and upgrade the installation to request consent.
- Use the exact Jira issue key and check the tunnel's resolver output for the
  HTTP status. A 403 usually indicates insufficient user/project permissions or
  unapproved app scopes; a 404 may indicate a wrong key or an issue the user
  cannot access.

The app's `@forge/bridge` UI is not a standalone Jira integration. Direct Vite
access shows only local sample data; Jira access requires the Forge resolver
context inside Jira. A separate public-hosting fallback needs its own
authenticated, tenant-safe backend and is not provided by a static UI.

## Confirming an account/site-specific failure

The Forge CLI must be logged into the Atlassian account that owns the app
before an installation or tunnel can be verified. After login:

1. Run `forge install list -e development --json` from `forge-app/` and confirm
   the app is installed on the Jira site you are opening.
2. Keep `npm run ui:dev` running from the repository root, then run
   `npm run tunnel` in a second terminal.
3. In that Jira site, use Commitment Inbox to extract a known issue that the
   invoking user can browse. Record the resolver's HTTP status and relevant
   sanitized tunnel output.

To diagnose an account/site mismatch, the needed evidence is the target Jira
site, the installed Forge environment/app ID, a test issue key accessible to
the invoking user, and the sanitized resolver/tunnel error. Never share API
tokens, cookies, or unredacted HAR files.
