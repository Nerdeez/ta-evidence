# @ta/web-portfolios

The portfolio list at `/` is the default landing page after IAM sign-in. It requires a verified session, with no role restriction.

Users can create multiple portfolios by name. Each portfolio belongs to its creator (`user_id`). The list shows owned portfolios newest first, independent of the user's IAM role.

Portfolio names in the list link to `/{portfolioId}`. Successful creation opens that page directly and shows a one-time confirmation toast. The detail page requires a verified session and shows an empty holdings state. Invalid IDs, missing portfolios, and portfolios owned by someone else all return a 404.

Run `pnpm dev` from the repository root and open [https://portfolios.ta-evidence.localhost](https://portfolios.ta-evidence.localhost). The direct development port is `3005`.

Run `pnpm --filter @ta/web-portfolios test` for the database integration tests (Node + PGlite; no browser). Use `test:ui` or `test:watch` to run them in the Vitest UI or watch mode. To drive the real app in a visible browser, use the e2e scripts below.

With the stack running, run `pnpm --filter @ta/web-portfolios e2e` from the root. Tests use the IAM login form and the shared session cookie across both hosts.

- `e2e:browser` — headed Chromium (`playwright test --headed`)
- `e2e:ui` — Playwright UI mode
- `e2e:debug` — inspector / step-through

See [domain architecture](../../../docs/architecture/domain.md) for production origins and cookie configuration.
