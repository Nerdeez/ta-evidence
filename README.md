# TA Evidence

Open-source economic research and free APIs for economic data, released under the [MIT License](LICENSE).

This repository publishes research focused on financial markets—especially equities—and provides developer-friendly APIs so anyone can build on the same data we use in our work.

## What we do

- **Economic research** — Open, reproducible analysis of markets and the broader economy
- **Free data APIs** — MIT-licensed endpoints for economic and market data
- **Developer access** — Register for an API key and use the APIs freely within published rate limits

## Products

Deployable apps are grouped under `apps/web` (Next.js) and `apps/api` (Fastify). Package names follow `@ta/web-*` and `@ta/api-*`.

### Web

- **`@ta/web-strategies`** — Public site for strategy research and published conclusions (not a real-time trading product).
- **`@ta/web-iam`** — Sign-up, sign-in, and API key management; hosts Better Auth at `/api/auth/*`.
- **`@ta/web-portfolios`** — Portfolio list and default landing page after sign-in.

### API

Data is sourced from providers whose terms allow redistribution through free, open APIs. Our goal is to make high-quality market and strategy data accessible to researchers, students, and developers without paywalls or proprietary lock-in.

- **`@ta/api-ticker`** — Securities reference data and **historical** US equity bars—not live or real-time quotes. Planned: REST endpoints backed by `@ta/db`, API key authentication, and rate limits for registered developers.
- **`@ta/api-strategies`** — Strategy analytics (e.g. filling-the-gap). Endpoints are added incrementally; see `apps/api/strategies`.

## API access

1. Register for a developer account via `@ta/web-iam`
2. Create an API key
3. Call `@ta/api-ticker` or `@ta/api-strategies` within your rate limit

Open documentation and client examples will grow alongside each API. All API code and data pipelines in this repository are MIT licensed.

## Repository structure

### Apps and packages

| Path | Description |
| --- | --- |
| `apps/web/strategies` (`@ta/web-strategies`) | Public site — strategy research and published conclusions |
| `apps/web/iam` (`@ta/web-iam`) | Sign-in, account, and API key management |
| `apps/web/portfolios` (`@ta/web-portfolios`) | Portfolio list for all verified users |
| `apps/api/ticker` (`@ta/api-ticker`) | REST API for securities and company reference data |
| `apps/api/strategies` (`@ta/api-strategies`) | REST API for strategy analytics (e.g. filling-the-gap) |
| `packages/db` (`@ta/db`) | Database schema, migrations, and client |
| `packages/mocks` (`@ta/mocks`) | Fixture market data for dev and E2E |
| `packages/ui` (`@ta/ui`) | Shared UI components, design tokens, and Tailwind entry (`@ta/ui/tailwind.css`) |
| `packages/shell` (`@ta/shell`) | Shared app chrome (site header, account menu) for web apps |
| `packages/tsconfig` (`@ta/tsconfig`) | Shared TypeScript configuration |

Deployable apps live under `apps/web` (Next.js) and `apps/api` (Fastify):

```
apps/
├── web/
│   ├── strategies/  # @ta/web-strategies
│   ├── iam/         # @ta/web-iam
│   └── portfolios/  # @ta/web-portfolios
└── api/
    ├── ticker/      # @ta/api-ticker
    └── strategies/  # @ta/api-strategies
```

## Development

Install dependencies:

```sh
pnpm install
cp .env.example .env   # secrets only — shared dev defaults are in `.env.development`
```

Add `BETTER_AUTH_SECRET` to `.env` (see `.env.example`; generate with `openssl rand -base64 32`). Optional: `OCR_LLM_TOKEN` for `pnpm code-review`.

With Docker running, trust the local HTTPS certificate authority once for this checkout, then start development:

```sh
pnpm dev:trust
pnpm dev
```

`pnpm dev` starts Postgres, applies migrations and fixtures, then starts Portless and all dev apps. Workspace package changes (e.g. `@ta/shell`) trigger a `build` and restart dependent Next dev servers via [Turborepo watch](https://turborepo.dev/docs/reference/watch).

- Site: [https://ta-evidence.localhost](https://ta-evidence.localhost)
- IAM: [https://account.ta-evidence.localhost](https://account.ta-evidence.localhost)
- Portfolios: [https://portfolios.ta-evidence.localhost](https://portfolios.ta-evidence.localhost)
- API: [https://api.ta-evidence.localhost/health](https://api.ta-evidence.localhost/health)

Ctrl+C stops the proxy and apps and removes the Postgres volume. Use `pnpm dev:apps` for direct ports when you manage the database yourself. See [domain architecture](docs/architecture/domain.md) for routing and [database workflows](packages/db/README.md) for schema changes.

Build everything:

```sh
pnpm build
```

Lint and format:

```sh
pnpm lint
pnpm format
```

Run a specific app:

```sh
pnpm exec turbo dev --filter=./apps/web/strategies
pnpm exec turbo dev --filter=./apps/web/iam
pnpm exec turbo dev --filter=./apps/web/portfolios
pnpm exec turbo dev --filter=./apps/api/ticker
pnpm exec turbo dev --filter=./apps/api/strategies
```

## Data origin

Our goal is to create an open source MIT license data for stocks.
To achieve that we have to make sure that the source of our data arrives from a location that allows to take 
that data and distribute it in an open license

## Contributing

Contributions are welcome. Research, data pipelines, API improvements, and documentation all help make open economic data more accessible.

## License

MIT — see [LICENSE](LICENSE) for details.
