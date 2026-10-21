<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Project continuity

Read docs/STATUS.md and docs/ARCHITECTURE.md before changing the app. Keep docs/STATUS.md updated with completed/in-progress/not-started tasks and accurate verification results. Do not record tokens, claim URLs, or other credentials in tracked files. Use Node 24 and npm ci with the lockfile. Preserve the existing repository history and private visibility.

## Commit policy

Preserve published commit history. Keep future commits focused on one feature, fix, or documentation change, with descriptive messages such as `feat(search): add city suggestions` or `fix(timezone): correct sunrise formatting`. Do not squash unrelated changes or rewrite existing commits.
