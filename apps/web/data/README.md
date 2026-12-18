# @ta/web-data

Next.js app for data managers (Q10 uploads and related workflows). Access requires the **dataManager** or **admin** role.

## Development

From the repository root:

```sh
pnpm exec turbo dev --filter=./apps/web/data
```

Or from this directory:

```sh
pnpm dev
```

With root `pnpm dev`, Portless serves [https://data.ta-evidence.localhost](https://data.ta-evidence.localhost)
(see [domain architecture](../../../docs/architecture/domain.md)). Standalone Turbopack listens at
[http://localhost:3004](http://localhost:3004). Sign-in is handled by `@ta/web-iam` (`BETTER_AUTH_URL`).

## E2e tests

Defaults in [`.env.e2e`](./.env.e2e) match Portless hostnames. One-time: `pnpm dev:trust` at the repo root.

```sh
# from repo root — DB, Portless, IAM, and web-data
pnpm dev

# another terminal
pnpm --filter @ta/web-data e2e
```

## Build

```sh
pnpm build
pnpm start
```