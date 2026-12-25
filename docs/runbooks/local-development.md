# Local development

## Requirements

- Node.js 18 or newer and npm
- Forge CLI logged into the Atlassian account that owns the app
- The app's development environment installed on the Jira site you will open

The repository root is the npm workspace root. The active Forge app is
`forge-app/`. The quarantined [`apps/forge/`](../../apps/forge/) directory is
an obsolete scaffold with an empty manifest; do not build or deploy from it.

## First setup

1. Copy `.env.example` to `.env` only if the Forge CLI needs environment-based
   authentication. Keep `.env` untracked and never paste tokens into logs or
   support messages.
2. From the repository root, install and build:

   ```bash
   npm install
   npm run build
   ```

3. Deploy the app:

   ```bash
   npm run deploy
   ```

4. Install it on the target Jira site (or upgrade an existing installation):

   ```bash
   cd forge-app
   forge install -e development --site <your-site>.atlassian.net
   ```

   For an existing installation, use `forge install --upgrade` with the same
   environment and site. This is particularly important after changing scopes;
   an administrator must approve newly requested permissions.

## Everyday development

The Custom UI and Forge tunnel are separate processes. Open two terminals at
the repository root:

```bash
npm run ui:dev
```

```bash
npm run tunnel
```

The UI server and manifest both use port 3000. Verify the local UI responds at
`http://localhost:3000/`; keep both commands running while testing the
development app in Jira. `forge tunnel` does not start Vite.

The tunnel is explicitly pinned to the Forge `development` environment so it
matches the deployment script. When only UI code changes, `npm run ui:dev`
serves it immediately. When manifest scopes, modules, or storage definitions
change, rebuild/deploy and upgrade the site's installation.

## Local UI versus standalone hosting

Opening Vite directly outside Jira uses sample data in a read-only preview.
The Forge bridge and Jira actions are only loaded when the UI is embedded in an
Atlassian product. The preview is not a standalone Jira-connected deployment
or an offline backup. Hosting it independently would require a separately
designed and secured backend, Atlassian OAuth, tenant isolation, and data
storage; do not put Jira API tokens in the browser.
