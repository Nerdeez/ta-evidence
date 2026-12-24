# @ta/web-portfolios

The portfolio list at `/` is the default landing page after IAM sign-in. It requires a verified session, with no role restriction.

Users can create multiple portfolios by name. Each starts private, with the creator as its sole portfolio admin. The list shows memberships newest first, independent of the user's IAM role.

Run `pnpm dev` from the repository root and open [https://portfolios.ta-evidence.localhost](https://portfolios.ta-evidence.localhost). The direct development port is `3005`.

Run `pnpm --filter @ta/web-portfolios test` for the database integration tests. These apply the migrations in PGlite without a running development stack.

With the stack running, run `pnpm --filter @ta/web-portfolios e2e` from the root. Tests use the IAM login form and the shared session cookie across both hosts.

See [domain architecture](../../../docs/architecture/domain.md) for production origins and cookie configuration.
