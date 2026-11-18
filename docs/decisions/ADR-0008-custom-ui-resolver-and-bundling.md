# ADR-0008: Custom UI Resolver Binding & Iframe Bridge Configuration

**Status**: accepted

## Context

When launching the Forge Custom UI in Jira Cloud, the Custom UI iframe bridge timed out
(`Failed to open iframe bridge TimeoutError: Handshake timeout: no response within 20000ms`),
accompanied by module syntax errors (`Uncaught SyntaxError: Cannot use 'import.meta' outside a module`).

## Root Cause Analysis

1. **Missing Resolver Module Binding**: In `forge-app/manifest.yml`, `ui-resolver` was defined
   under `function:`, but none of the Custom UI extension modules (`jira:globalPage`,
   `jira:issuePanel`, `confluence:globalPage`) referenced it via `resolver: function: ui-resolver`.
   Atlassian's host bridge container (`InnerIframe.tsx`) requires the resolver connection to
   establish the handshake for Custom UI invocations.
2. **Invalid Module Attributes**: In `manifest.yml`, top-level `route:` attributes (`route: /`,
   `route: /issue-panel`, `route: confluence`) were placed directly on product module definitions
   instead of conforming to the Forge Custom UI schema.
3. **Missing Resource Tunnel Mapping**: The `promise-ledger-ui` resource definition lacked a
   `tunnel: port: 3000` mapping, which is required for `forge tunnel` to tunnel requests to the
   local Vite development server.
4. **Vite Script Entry & Server Settings**: The HTML template used an absolute path
   `<script type="module" src="/src/main.tsx">`, which resolves to the host domain root inside
   sandboxed iframes rather than relative to the app base. It was corrected to `./src/main.tsx`
   with relative base and strict server options.
5. **Issue Panel Navigation**: The Custom UI router previously nested the issue panel inside the
   full layout sidebar. `App.tsx` now dynamically detects the `jira:issuePanel` context via
   `@forge/bridge` `view.getContext()` and routes to the standalone `/issue-panel` view without
   the 240px dashboard navigation shell.

## Consequences

- Forge Custom UI bridge establishes handshake without timeout.
- All `@forge/bridge` `invoke()` calls dispatch correctly to `ui-resolver`.
- Production bundle builds into self-contained static assets with relative paths and no unbundled `import.meta`.
- `forge tunnel` works seamlessly with both the backend resolvers and optional local frontend server.
