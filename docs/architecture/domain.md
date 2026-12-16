# Domain and URL architecture

Official hostname and path conventions for TA Evidence in **production** and **local development**. Ingress (Kubernetes) and the local dev gateway should route by host first; paths belong to individual apps.

## Summary

| Surface | Production host | Local host | Monorepo app |
| --- | --- | --- | --- |
| Public site (marketing, strategies, blog) | `ta-evidence.com` | `ta-evidence.localhost` | `@ta/web-strategies` |
| Logged-in product (portfolios, workspace) | `app.ta-evidence.com` | `app.ta-evidence.localhost` | _future `@ta/web-app`_ |
| Account / IAM (auth + API keys + admin) | `account.ta-evidence.com` | `account.ta-evidence.localhost` | `@ta/web-iam` |
| Public REST API | `api.ta-evidence.com` | `api.ta-evidence.localhost` | `@ta/api-strategies` |
| Data management (internal) | `data.ta-evidence.com` | `data.ta-evidence.localhost` | `@ta/web/data` |
| Internal ticker API (not public) | cluster-internal only | not on public API host | `@ta/api-ticker` |

**Canonical marketing origin:** apex `https://ta-evidence.com`. Redirect `https://www.ta-evidence.com` → apex (301).

---

## Design rules

1. **One deployable app per subdomain** — Different lifecycle, scaling, and security boundaries map to different hosts. Do not mount unrelated Next.js apps on the same host without an explicit multi-zone plan.
2. **Paths are in-app sections** — e.g. `/strategies/*` on the public site, `/admin/*` on account. Avoid using apex paths to stitch together separate deployables (`/account/*` on marketing) unless documented as a multi-zone exception.
3. **Public API only on `api.*`** — Machine clients, API keys, and documented REST routes. Do not host Better Auth (`/api/auth/*`) on the API subdomain.
4. **IAM on a single account origin** — Better Auth `baseURL` is the public origin of `@ta/web-iam`. Public login flows and private dashboard/admin share that host; access control is path- and role-based.
5. **Session cookies on the registrable domain** — Production cookies use `Domain=.ta-evidence.com` so `ta-evidence.com`, `app.`, `account.`, and `data.` can share a session. Configure Better Auth `trustedOrigins` for every browser origin that runs the auth client.
6. **Local mirrors production hostnames** — Use `*.ta-evidence.localhost` (and a local TLS/proxy) so URLs, redirects, and cookie behavior match prod. Until the dev gateway ships, apps may still listen on fixed ports; env vars should target the **hostname** shape below, not `localhost:PORT`, for new work.

---

## Production

### `ta-evidence.com` — public site

**Purpose:** SEO, brand, strategy catalog, blog, legal pages.

**Example paths:**

| Path | Description |
| --- | --- |
| `/` | Home / marketing |
| `/strategies` | Strategy index |
| `/strategies/*` | Strategy detail (e.g. filling-the-gap) |
| `/blog/*` | Blog (when added) |

**App:** `@ta/web-strategies` (may grow into general marketing + content).

**Navigation:** “Sign in” → `https://account.ta-evidence.com/login` (with appropriate `callbackURL` to `app` or return URL).

---

### `app.ta-evidence.com` — product (authenticated)

**Purpose:** Post-login workspace — portfolios and product features.

**Example paths:**

| Path | Description |
| --- | --- |
| `/` | App home |
| `/portfolios` | Portfolio list |
| `/portfolios/*` | Portfolio detail / edit |

**App:** Future dedicated web app; not necessarily the strategies marketing app.

**Auth:** Requires session (cookie from account origin). Unauthenticated users redirect to account login with return URL.

---

### `account.ta-evidence.com` — IAM / account

**Purpose:** Identity, account settings, API keys, staff user admin. Hosts Better Auth at `/api/auth/*`.

**Public (unauthenticated) paths:**

| Path | Description |
| --- | --- |
| `/login`, `/signup` | Sign-in / registration |
| `/verify-email` | Email verification |
| `/forgot-password`, `/reset-password` | Password reset |
| `/api/auth/*` | Better Auth API |

**Authenticated paths:**

| Path | Description |
| --- | --- |
| `/dashboard` | API keys and account overview |
| `/change-password` | Password change |

**Staff / admin paths:**

| Path | Description |
| --- | --- |
| `/admin/users`, `/admin/users/*` | User administration (`admin` role) |

**App:** `@ta/web-iam`.

**Env:** `BETTER_AUTH_URL=https://account.ta-evidence.com` (no trailing slash).

---

### `api.ta-evidence.com` — public REST API

**Purpose:** Versioned HTTP API for API key holders and integrations.

**Example paths:**

| Path | Description |
| --- | --- |
| `/health` | Health check |
| `/v1/security` | Securities list (example) |
| `/v1/*` | Future public routes |

**App:** `@ta/api-strategies` (additional public services may share this host under new `/v1/...` prefixes or future versioning policy).

**Auth:** `x-api-key` (not session cookies on this host for customer API usage).

---

### `data.ta-evidence.com` — data management

**Purpose:** Internal tools for curated data (e.g. `dataManager` role). Not linked from public marketing.

**App:** `@ta/web/data`.

**Auth:** Session required; permissions enforced per route (see `@ta/auth` roles).

---

### Internal APIs (not on `api.ta-evidence.com` until explicitly public)

| Service | Exposure |
| --- | --- |
| `@ta/api-ticker` | Cluster-internal or called from backend/BFF only until documented on `api.*` |

---

## Local development

Local hostnames mirror production. A dev gateway (e.g. Caddy) terminates TLS and reverse-proxies to app processes on fixed ports.

| Production | Local | Typical dev port (interim) |
| --- | --- | --- |
| `ta-evidence.com` | `ta-evidence.localhost` | 3000 (`@ta/web-strategies`) |
| `app.ta-evidence.com` | `app.ta-evidence.localhost` | TBD |
| `account.ta-evidence.com` | `account.ta-evidence.localhost` | 3001 (`@ta/web-iam`) |
| `api.ta-evidence.com` | `api.ta-evidence.localhost` | 3002 (`@ta/api-strategies`) |
| `data.ta-evidence.com` | `data.ta-evidence.localhost` | TBD |

Developers open **`https://ta-evidence.localhost`** (and sibling hosts), not bare `http://localhost:3000`, once the gateway is enabled. Trust the local CA once per machine (gateway docs).

**Interim:** Root `.env.development` may still use `http://localhost:PORT` until gateway rollout; migrating env to `https://*.ta-evidence.localhost` is the target state documented here.

### Local dev lifecycle

`pnpm dev` at the repository root runs the dev orchestrator (`scripts/dev.ts`):

1. Start Postgres (`docker compose up -d --wait`)
2. Apply migrations (`pnpm db:migrate`)
3. Seed fixture data (`pnpm db:seed`)
4. Run all app dev servers (`turbo run dev`)

**Ephemeral database:** stopping dev (Ctrl+C or when Turbo exits) runs `docker compose down -v`, which removes the Postgres volume. The next `pnpm dev` repeats migrate + seed so local data matches fixtures and E2E expectations.

| Script | Purpose |
| --- | --- |
| `pnpm dev` | Full lifecycle: prepare DB, apps, teardown on exit |
| `pnpm dev:apps` | Apps only (no Docker); use when Postgres is managed elsewhere |
| `pnpm db:prepare` | Up + migrate + seed (same steps as dev startup; for CI/E2E) |
| `pnpm db:teardown` | `compose down -v` |

Do not run `pnpm db:studio` expecting the database to survive after `pnpm dev` stops—the volume is destroyed on teardown.

Portless / lazy per-host app startup is planned separately; this lifecycle is independent of the gateway.

---

## Environment variables

Shared files: `.env.development` (committed defaults), `.env` (secrets, gitignored). See `.env.example`.

### Production (illustrative)

```dotenv
BETTER_AUTH_URL=https://account.ta-evidence.com

NEXT_PUBLIC_SITE_URL=https://ta-evidence.com
NEXT_PUBLIC_APP_URL=https://app.ta-evidence.com
NEXT_PUBLIC_ACCOUNT_URL=https://account.ta-evidence.com
NEXT_PUBLIC_API_STRATEGIES_URL=https://api.ta-evidence.com
```

### Local (target, with gateway)

```dotenv
BETTER_AUTH_URL=https://account.ta-evidence.localhost

NEXT_PUBLIC_SITE_URL=https://ta-evidence.localhost
NEXT_PUBLIC_APP_URL=https://app.ta-evidence.localhost
NEXT_PUBLIC_ACCOUNT_URL=https://account.ta-evidence.localhost
NEXT_PUBLIC_API_STRATEGIES_URL=https://api.ta-evidence.localhost
```

### Better Auth `trustedOrigins`

Include every origin whose browser UI calls Better Auth (auth client or cross-origin fetches):

- `https://ta-evidence.com` (and `https://www.ta-evidence.com` if not redirected before the request)
- `https://app.ta-evidence.com`
- `https://account.ta-evidence.com`
- `https://data.ta-evidence.com`
- Local equivalents: `https://ta-evidence.localhost`, `https://app.ta-evidence.localhost`, etc.

Today `@ta/auth` uses `NEXT_PUBLIC_WEB_STRATEGIES_URL` for the strategies origin; prefer renaming or aliasing to `NEXT_PUBLIC_SITE_URL` over time for clarity.

---

## Cross-app navigation

Shared UI (`@ta/shell`) links across origins with absolute URLs:

| Action | Target |
| --- | --- |
| Sign in / sign up | `NEXT_PUBLIC_ACCOUNT_URL` + `/login`, `/signup` |
| API keys / account menu | `NEXT_PUBLIC_ACCOUNT_URL` + `/dashboard`, `/change-password` |
| Admin users | `NEXT_PUBLIC_ACCOUNT_URL` + `/admin/users` |
| Product home | `NEXT_PUBLIC_APP_URL` |
| API quick-start (curl) | `NEXT_PUBLIC_API_STRATEGIES_URL` + `/v1/...` |

Use full page navigation (`<a href>`, `window.location`) when changing subdomain. Use Next.js client routing only within a single app host.

---

## Optional future hosts

| Host | Use |
| --- | --- |
| `developers.ta-evidence.com` or `docs.ta-evidence.com` | API documentation |
| `status.ta-evidence.com` | Status page |
| `admin.ta-evidence.com` | Split staff tools from `account` if blast-radius or network policy requires it |

Not required for initial launch; `account.ta-evidence.com/admin/*` and `data.ta-evidence.com` suffice initially.

---

## Related docs

- `@ta/auth` — [packages/auth/README.md](../../packages/auth/README.md) (`BETTER_AUTH_URL`, trusted origins)
- `@ta/api-strategies` — [apps/api/strategies/README.md](../../apps/api/strategies/README.md) (`/v1/`, production API host)
- Local dev gateway — _to be documented when `apps/gateway` lands_

## Changelog

| Date | Change |
| --- | --- |
| 2026-12-16 | Initial subdomain strategy: site, app, account, api, data; local `*.ta-evidence.localhost` mirror |
| 2026-12-16 | Document `pnpm dev` orchestrator: ephemeral Postgres, migrate + seed on start |