# Vercel agent setup

Verified 2026-10-21 using https://vercel.com/get-started.md.

## Completed

- Global official Vercel CLI 65.0.0 installed; `vercel whoami` confirms `shivang-madhwal`.
- Official Vercel plugin 0.21.4 installed for Codex at user scope through the Codex marketplace (`vercel@openai-curated`). No standalone Vercel skill pack was added.
- Plugin includes its `commands/status.md` guidance and Vercel platform skills. Existing separate `vercel-deploy` skill predates this setup.
- Shared MCP entry `vercel` added to user-wide Codex configuration at `~/.codex/config.toml`; endpoint exactly `https://mcp.vercel.com`.
- MCP OAuth login completed successfully; `codex mcp get vercel --json` confirms enabled HTTP transport and `codex mcp list` reports OAuth.
- Existing `weatherwise` project retained; official CLI inspect confirms Next.js preset, repository root, Node 24.x. No additional project created.

## Verification after restarting Codex

The plugin installer requires restarting the agent tools. This running chat does not yet expose the new Vercel MCP tools. After restart:

1. Confirm the Vercel plugin and status guidance are available.
2. Call `search_vercel_documentation` to verify tool loading.
3. Call authenticated read-only `list_teams` to verify MCP access.
4. Keep confirmation enabled for MCP mutations.

These two MCP calls have not yet been verified. CLI authentication and MCP authentication are separate; both login flows have completed.

## Separate project automation work

This global agent setup does not configure GitHub Actions secrets. See DEPLOYMENT.md for the remaining VERCEL_TOKEN, VERCEL_ORG_ID, VERCEL_PROJECT_ID and VERCEL_DEPLOY_ENABLED setup. Do not commit local OAuth tokens or Vercel credentials.
