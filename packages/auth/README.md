# @ta/auth

Shared [Better Auth](https://better-auth.com) configuration for the TA Evidence monorepo. This package defines how users sign in and how sessions are stored; it does **not** own the database schema files (those live in `@ta/db`).

## Purpose

`@ta/auth` is the home for:

- **`betterAuth({ … })`** — plugins, providers, session options, and the Drizzle adapter pointing at `@ta/db`
- **Server helpers** (as we add them) — session lookup, Next.js route handlers, typed `AuthUser` / `AuthSession`
- **Auth CLI input** — the config file Better Auth reads when generating Drizzle tables

The **IAM web app** (`@ta/web-iam`) is the auth **server**: it mounts Better Auth at `/api/auth/*` using **`@ta/auth/next`**. REST APIs use **`@ta/auth`** and **`@ta/auth/api-key`** (`verifyApiKeyFromHeaders`, `x-api-key`).

## Exports

| Import             | Use                                                                                      |
| ------------------ | ---------------------------------------------------------------------------------------- |
| `@ta/auth`         | Better Auth instance (`auth`, session types)                                             |
| `@ta/auth/api-key` | `PublicApiKey`, `formatMaskedApiKeyDisplay`, verification (`verifyApiKeyFromHeaders`, …) |
| `@ta/auth/next`    | Next.js `auth`, `requireSession`, `requirePermission` / `canPermission`, permissions exports |
| `@ta/auth/testing` | Test helpers: `createTestApiKey`, `createTestUser`, `beforeEachSignIn`, `signInTestUser`, `apiKeyHeaders` (not for production) |

## Stack

- [Better Auth](https://better-auth.com/docs/installation) — authentication API and session cookies
- [`@better-auth/drizzle-adapter`](https://better-auth.com/docs/adapters/drizzle) — persists users and sessions via Drizzle
- [`@ta/db`](../../db/README.md) — PostgreSQL client and table definitions (including generated auth tables)

## Environment

Shared local defaults live in committed **`.env.development`** at the repository root. Put secrets in gitignored **`.env`** (see `.env.example`).

| Variable | File | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | `.env.development` | PostgreSQL (`@ta/db`, Drizzle adapter) |
| `BETTER_AUTH_URL` | `.env.development` | Public origin of `@ta/web-iam` (e.g. `http://localhost:3001`) |
| `NEXT_PUBLIC_WEB_STRATEGIES_URL` | `.env.development` | `@ta/web-strategies`; Better Auth `trustedOrigins` |
| `NEXT_PUBLIC_WEB_DATA_URL` | `.env.development` | `@ta/web-data`; Better Auth `trustedOrigins` |
| `BETTER_AUTH_SECRET` | `.env` | Signing / encryption secret (≥ 32 chars, high entropy) |
| `BETTER_AUTH_COOKIE_DOMAIN` | Environment (optional) | Parent domain for a shared session cookie; omitted for host-only cookies |

The root `pnpm dev` command sets the local HTTPS origins and cookie domain automatically.
See the [domain architecture](../../docs/architecture/domain.md#local-development).

## Generating auth tables in `@ta/db`

Better Auth owns the shape of the `user`, `session`, `account`, and `verification` tables. Do **not** hand-write those Drizzle definitions.

1. Edit `src/better-auth/config.ts` / `src/better-auth/api.auth.ts` as needed.
2. From the **repository root**, regenerate Drizzle definitions (includes tables for enabled plugins such as API keys):

   ```bash
   pnpm dlx auth@1.7.7 generate \
     --config packages/auth/src/better-auth/api.auth.ts \
     --output packages/db/src/schema/auth.ts \
     --adapter drizzle \
     --dialect pg \
     -y
   ```

   Pin the CLI to the same Better Auth version as the catalog (`better-auth` / `@better-auth/*` in `pnpm-workspace.yaml`).

3. Export any new tables from `packages/db/src/schema/index.ts` if the CLI added them, then apply Drizzle migrations:

   ```bash
   pnpm db:generate
   pnpm db:migrate
   ```

   For a local reset instead of incremental migrate, use `pnpm db:reset` (see `@ta/db`).

Regenerate `packages/db/src/schema/auth.ts` whenever you change Better Auth config (plugins, extra user fields, etc.).

## Admin plugin and roles

The Better Auth **admin** plugin is enabled in `createAuthOptions()`. Access control lives in `src/better-auth/permissions.ts`:

- **`user`** — default at signup (`defaultRole: "user"`).
- **`admin`** — IAM user management (list users, set roles, impersonate, etc.).
- **`dataManager`** — `q10` permissions for `@ta/web-data` (enforced via `requireDataAppAccess` / `canAccessDataApp`).

Promote the first admin after migrate:

```bash
pnpm dlx auth@1.7.7 create-admin --config packages/auth/src/better-auth/api.auth.ts \
  --email you@example.com --name "Admin" --role admin
```

In tests, set `user.role` to `admin` in the database (see IAM e2e for `/admin/users`).

## Development

From the repository root:

```bash
pnpm install
pnpm --filter @ta/auth check-types
pnpm --filter @ta/auth build
```

## Package layout

```text
packages/auth/
├── src/
│   ├── next.ts          # `@ta/auth/next` entry (Better Auth + future Next helpers)
│   ├── better-auth/
│   │   ├── config.ts    # shared betterAuth options (CLI reads enabled plugins)
│   │   ├── api.auth.ts  # Node API instance — `@ta/auth`, Better Auth CLI `--config`
│   │   ├── next.auth.ts # Better Auth instance + session types
│   │   ├── session.ts       # `getServerSession`, `requireSession` (App Router)
│   │   └── api-key.ts   # x-api-key verification helpers
│   ├── testing.ts       # `@ta/auth/testing` entry
│   └── testing/
│       └── api-key.ts
├── package.json
├── tsconfig.json
└── README.md
```

## License

MIT — see [LICENSE](../../LICENSE) in the repository root.
