# Domain and URL architecture

Official hostname and path conventions for TA Evidence in **production** and **local development**. Ingress (Kubernetes) and the local dev gateway should route by host first; paths belong to individual apps.

## Summary

| Surface | Production host | Local host | Monorepo app |
| --- | --- | --- | --- |
| Public site (marketing, strategies, blog) | `ta-evidence.com` | `ta-evidence.localhost` | `@ta/web-strategies` |
| Portfolios (default after sign-in) | `portfolios.ta-evidence.com` | `portfolios.ta-evidence.localhost` | `@ta/web-portfolios` |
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
5. **Share session cookies explicitly** — Set `BETTER_AUTH_COOKIE_DOMAIN=ta-evidence.com` in production when deploying the trusted sibling apps that need a shared session. Without it, Better Auth uses host-only cookies. Configure Better Auth `trustedOrigins` for authorized browser origins and CORS separately for any endpoints they call cross-origin.
6. **Local mirrors production hostnames** — The HTTPS dev gateway serves the equivalent `.localhost` hosts. Direct ports remain available for standalone development and existing E2E tooling.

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

**Navigation:** “Sign in” → `https://account.ta-evidence.com/login` → `https://portfolios.ta-evidence.com/`.

---

### `portfolios.ta-evidence.com` — portfolios (authenticated)

**Purpose:** The portfolio list at `/` is the default destination after sign-in and automatic sign-in following email verification.

**App:** `@ta/web-portfolios`.

**Auth:** All verified users, regardless of role. Signed-out visitors go to IAM `/login`; unverified sessions go to IAM `/verify-email`. The account menu links to IAM `/dashboard` for API keys.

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

`pnpm dev` runs a repository-scoped Portless HTTPS proxy on loopback port `443` (`https://<name>.localhost`, no port in the URL). Portless uses `--unprivileged --https`; run `pnpm dev:trust` once per checkout to trust its local CA. If binding `443` fails (another process owns it), stop that service or adjust Portless in [scripts/portless.ts](../../scripts/portless.ts). If a browser doesn't resolve the `.localhost` names, use a browser with built-in `.localhost` support or configure local hosts entries.

| Production | Local | Upstream port |
| --- | --- | --- |
| `ta-evidence.com` | `https://ta-evidence.localhost` | 3000 (`@ta/web-strategies`) |
| `account.ta-evidence.com` | `https://account.ta-evidence.localhost` | 3001 (`@ta/web-iam`) |
| `api.ta-evidence.com` | `https://api.ta-evidence.localhost` | 3002 (`@ta/api-strategies`) |
| `data.ta-evidence.com` | `https://data.ta-evidence.localhost` | 3004 (`@ta/web-data`) |
| `portfolios.ta-evidence.com` | `https://portfolios.ta-evidence.localhost` | 3005 (`@ta/web-portfolios`) |

Ticker has no gateway route. The `.env.development` direct-port defaults still apply to `dev:apps` and standalone app commands.

### Local dev lifecycle

`pnpm dev` at the repository root runs the dev orchestrator (`scripts/dev.ts`):

1. Start Postgres (`docker compose up -d --wait`)
2. Apply migrations (`pnpm db:migrate`)
3. Seed fixture data (`pnpm db:seed`)
4. Start Portless and app dev servers (`turbo watch build dev` — rebuilds workspace packages on change, then restarts interruptible dev tasks)

**Ephemeral database:** stopping dev (Ctrl+C or when Turbo exits) stops the apps and proxy, then runs `docker compose down -v`. The next `pnpm dev` repeats migrate + seed so local data matches fixtures and E2E expectations.

| Script | Purpose |
| --- | --- |
| `pnpm dev` | Full lifecycle: prepare DB, proxy, apps, teardown on exit |
| `pnpm dev:trust` | Trust the checkout's Portless CA |
| `pnpm dev:apps` | Direct-port apps only (no Docker or proxy) |
| `pnpm db:prepare` | Up + migrate + seed (same steps as dev startup; for CI/E2E) |
| `pnpm db:teardown` | `compose down -v` |

Do not run `pnpm db:studio` expecting the database to survive after `pnpm dev` stops—the volume is destroyed on teardown.

Lazy per-host app startup is planned separately.

---

## Environment variables

Shared files: `.env.development` (committed defaults), `.env` (secrets, gitignored). See `.env.example`.

### Production (illustrative)

```dotenv
BETTER_AUTH_URL=https://account.ta-evidence.com
BETTER_AUTH_COOKIE_DOMAIN=ta-evidence.com

NEXT_PUBLIC_ORIGIN_SITE=https://ta-evidence.com
NEXT_PUBLIC_ORIGIN_PORTFOLIOS=https://portfolios.ta-evidence.com
NEXT_PUBLIC_ORIGIN_API=https://api.ta-evidence.com
NEXT_PUBLIC_ORIGIN_DATA=https://data.ta-evidence.com
```

### Local (`pnpm dev` overrides)

```dotenv
BETTER_AUTH_URL=https://account.ta-evidence.localhost
BETTER_AUTH_COOKIE_DOMAIN=ta-evidence.localhost
NEXT_PUBLIC_ORIGIN_SITE=https://ta-evidence.localhost
NEXT_PUBLIC_ORIGIN_API=https://api.ta-evidence.localhost
NEXT_PUBLIC_ORIGIN_DATA=https://data.ta-evidence.localhost
NEXT_PUBLIC_ORIGIN_PORTFOLIOS=https://portfolios.ta-evidence.localhost
```

### Better Auth `trustedOrigins`

Include every origin whose browser UI calls Better Auth (auth client or cross-origin fetches):

- `https://ta-evidence.com` (and `https://www.ta-evidence.com` if not redirected before the request)
- `https://portfolios.ta-evidence.com`
- `https://account.ta-evidence.com`
- `https://data.ta-evidence.com`
- Local: `pnpm dev` passes the local origins above to Better Auth. IAM allows credentialed CORS for sign-out from every configured `NEXT_PUBLIC_ORIGIN_*` (apps that mount their own `/api/auth/*` sign out same-origin and do not use this).

Committed defaults use the `NEXT_PUBLIC_ORIGIN_<SURFACE>` prefix (see `@ta/workspace`). `@ta/auth` includes every set value in Better Auth `trustedOrigins`.

---

## Cross-app navigation

Shared UI (`@ta/shell`) links across origins with absolute URLs:

| Action | Target |
| --- | --- |
| Sign in / sign up | `BETTER_AUTH_URL` + `/login`, `/signup` |
| API keys / account menu | `BETTER_AUTH_URL` + `/dashboard`, `/change-password` |
| Admin users | `BETTER_AUTH_URL` + `/admin/users` |
| Portfolio list | `NEXT_PUBLIC_ORIGIN_PORTFOLIOS` |
| API quick-start (curl) | `NEXT_PUBLIC_ORIGIN_API` + `/v1/...` |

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
- Local dev gateway — [scripts/portless.ts](../../scripts/portless.ts)

## Changelog

| Date | Change |
| --- | --- |
| 2026-12-16 | Initial subdomain strategy: site, app, account, api, data; local `*.ta-evidence.localhost` mirror |
| 2026-12-16 | Document `pnpm dev` orchestrator: ephemeral Postgres, migrate + seed on start |
| 2026-12-18 | Portless HTTPS on loopback `443`; local URLs omit explicit port |