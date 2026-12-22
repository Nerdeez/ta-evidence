# @ta/web-portfolios

The portfolio list at `/` is the default landing page after IAM sign-in. It requires a verified session, with no role restriction.

Run `pnpm dev` from the repository root and open [https://portfolios.ta-evidence.localhost](https://portfolios.ta-evidence.localhost). The direct development port is `3005`.

With the stack running, run `pnpm --filter @ta/web-portfolios e2e` from the root. Tests use the IAM login form and the shared session cookie across both hosts.

See [domain architecture](../../../docs/architecture/domain.md) for production origins and cookie configuration.
