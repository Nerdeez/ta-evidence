# @ta/api-strategies

REST API for trading strategy analytics (e.g. filling-the-gap). Endpoints will be added in a follow-up change.

## Development

```sh
pnpm exec turbo dev --filter=./apps/api/strategies
```

The dev server listens on port 3002. Health check: `GET /health` → `{ "status": "ok" }`.

Public API routes are versioned under `/v1/` (e.g. `GET /v1/security`). In production the service is served at `https://api.ta-evidence.com`.
