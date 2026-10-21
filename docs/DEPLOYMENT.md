# Deployment and GitHub Actions

## CI

`ci.yml` runs on main pushes and pull requests: `npm ci`, TypeScript, domain tests, production build. Node 24, dependency lockfile, read-only repository permission, superseded CI cancellation.

## Vercel setup

1. Import `shivang-madhwal/weather-app` into your Vercel account. Select Next.js, repository root, Node 24. No app environment variables are needed.
2. If using GitHub Actions for deployment, turn off automatic Vercel Git deployments to avoid duplicates.
3. In GitHub repository Actions secrets, add `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`. Obtain project/org IDs from the linked project's Vercel settings or `.vercel/project.json` locally. Never commit tokens or `.vercel`.
4. Create GitHub environments `production` and `preview` if you want environment policies.
5. Add repository Actions variable `VERCEL_DEPLOY_ENABLED=true` to enable production deploys after successful main push CI. Until enabled, automatic deploy jobs skip.
6. Use the manual Deploy to Vercel workflow on main for a preview; select production only when ready. Manual runs deploy without first running CI, so use a verified commit.

The deployment workflow only consumes successful main push CI from this repository. It never executes untrusted fork PR code with deployment secrets. Pull requests currently get CI only; automated PR previews remain a follow-up.

## Local deployment

```sh
npx vercel deploy
# Production when intentionally requested:
npx vercel deploy --prod
```

No credentials are stored in source. A claimable preview created by the Codex Vercel skill is separate from your own ongoing GitHub/Vercel project configuration. Claim it in your browser if used.

## Rollback

Use Vercel's deployment history to promote a previous known-good deployment. Revert faulty source in GitHub so the next merge does not reintroduce it. Add a custom domain through Vercel after the production project is connected.

## Current deployment (2026-10-21)

- Live URL: https://weatherwise-omega.vercel.app
- Project dashboard: https://vercel.com/shivang-madhwals-projects/weatherwise
- Deployment: `dpl_EXykFtbBHQYjcg84zYaTTBszn6mu`, verified READY through official Vercel inspect.
- Project's first deployment automatically went to production. Deployment protection is enabled; review project access settings if anonymous public access is required.
- The CLI's automatic GitHub integration connection failed for the private repo. In Vercel's Git settings, grant the Vercel GitHub application access to `weather-app` if using native Git integration.
- For the provided GHA deployment workflow, add all three secrets and enable the repository variable. CLI authentication on a developer's machine does not authenticate GitHub runners.

## Full-page atmosphere preview (2026-10-21)

Verified READY via official Vercel CLI: https://weatherwise-5k5megs80-shivang-madhwals-projects.vercel.app. Feature source commit: `6029bf9`. Existing production alias remains on the previous deployment. This preview uses Vercel authentication protection.

## Animated weather transitions preview (2026-10-21)

Latest preview: https://weatherwise-ch698wx6s-shivang-madhwals-projects.vercel.app. Official CLI returned READY for deployment `dpl_6pLoPaNFhebvgLHchCpgcWHSSpk7`. Feature commit `b2b29a3` adds sky rolls and staggered forecast entrances. Production remains unchanged.

## Slower animation preview (2026-10-21)

Latest preview: https://weatherwise-hj4b6k4be-shivang-madhwals-projects.vercel.app (READY, feature adjustment `a45a0cb`). Sky roll 2.6 seconds; forecast entrances 1.4 seconds with 160ms stagger. Production unchanged.

## Latest production release (2026-10-21)

Supersedes the preview-only status above. On explicit user request, source commit `5cb0a3d` was deployed with `vercel deploy --prod --yes`. Official CLI returned READY and assigned https://weatherwise-omega.vercel.app to deployment `dpl_6beLqxvVbjeFPdr3VMuqFMk9kroD`. Full-page weather atmosphere, slower rolling transitions and top-right saved-place remove controls are now in production.

## Compact layout and named locations release (2026-10-21)

Production alias https://weatherwise-omega.vercel.app now points to READY deployment `dpl_Egre5Wm8okUKrkULmtXzjt9ftgXf`, source `68d92df`. Focused commits: `0d32d68` higher-contrast actions; `22b9dff` user-approved browser reverse geocoding; `68d92df` compact layout. Nine tests/build passed; desktop/mobile layout reviewed and location success/failure tested with mocked browser/provider data. No live GPS coordinates were sent to the reverse-geocoding provider during automated QA.

## Saved-place toolbar release (2026-10-21)

Production READY at https://weatherwise-omega.vercel.app, deployment `dpl_Ba1CGRxjfm42xvkcXnRA8JgobhB9`, source `58b8b81`. Includes `50d4bfe` five-place limit and `58b8b81` top toolbar with separate selected/remove icon cells. Ten tests/build/CI passed; browser hover geometry verified at 1135px and 390px without overlap or overflow. Bottom slogan removed.

## Subtle saved-place controls (2026-10-21)

Production READY from source `62dd79a`: https://weatherwise-omega.vercel.app, deployment `dpl_BSKfweTgXpM6wGZ7smBNJdhpQj9C`. Active dot removed. Background-free cross appears on tile hover/keyboard focus and stays available on touch. Build and browser computed-style checks passed.

## Automatic location on startup (2026-10-21)

Production READY: https://weatherwise-omega.vercel.app, source `da66b94`, deployment `dpl_Ejvokf8HfdY8EiidejTZgdUkNrQ4`. User explicitly approved automatic GPS sharing with BigDataCloud after browser permission. Ten local tests/build passed; mocked browser tests verified one startup city lookup, denied-permission fallback and cancellation on manual city selection. No fixture coordinates reached BigDataCloud.
