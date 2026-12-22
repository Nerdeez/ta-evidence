# @ta/web-iam

Next.js app for user signup, sign-in, and authentication for the TA Evidence API. It will include login, signup, forgot password, verify email, and a dashboard for creating API keys.

## Routes

Route groups organize layouts without changing URLs:

- **`(auth)/`** — sign-in flows (`/login`, `/signup`, `/forgot-password`, `/reset-password`, `/verify-email`); shared centered layout
- **`(account)/`** — signed-in area (`/dashboard`, `/change-password`, …); layout runs `requireSession()` from `@ta/auth/next`
- **`/`** — account landing

Sign-in and successful email verification open `@ta/web-portfolios` at `NEXT_PUBLIC_ORIGIN_PORTFOLIOS`. The account menu's **API keys** item opens the IAM dashboard.

## Development

For the full stack, run `pnpm dev` from the repository root and open
[https://account.ta-evidence.localhost](https://account.ta-evidence.localhost).
For standalone HTTP development:

```sh
pnpm exec turbo dev --filter=./apps/web/iam
```

Or from this directory:

```sh
pnpm dev
```

The standalone Turbopack server listens at [http://localhost:3001](http://localhost:3001).
Direct ports for `dev:apps`: strategies 3000, IAM 3001, API 3002, ticker 3003, `@ta/web-data` 3004, `@ta/web-portfolios` 3005
(see [domain architecture](../../../docs/architecture/domain.md)).
For standalone HTTP e2e, point Playwright at port 3001 via gitignored `.env.e2e.local` (see comments in
[`.env.e2e`](./.env.e2e)).

## E2e tests

Defaults in [`.env.e2e`](./.env.e2e) target the same Portless hostnames as root `pnpm dev`.
One-time: `pnpm dev:trust` at the repo root (trusts the local CA in the browser/OS).

```sh
# from repo root — DB, Portless, and apps
pnpm dev

# another terminal
pnpm --filter @ta/web-iam e2e
```

## Build

```sh
pnpm build
pnpm start
```
