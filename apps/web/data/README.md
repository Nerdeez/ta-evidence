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

The dev server uses Turbopack (`next dev --turbopack`) and serves at [http://localhost:3004](http://localhost:3004). Sign-in is handled by `@ta/web-iam` (`BETTER_AUTH_URL`).

## Build

```sh
pnpm build
pnpm start
```