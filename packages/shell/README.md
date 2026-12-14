# @ta/shell

Shared app chrome for TA Evidence Next.js apps (site header, account menu). Depends on `@ta/auth` and `@ta/ui`; product navigation and IAM URLs live here rather than in the design-system package.

## Exports

| Import | Use |
| --- | --- |
| `@ta/shell/header` | `Header` server component for root layouts |

## Consumers

`@ta/web-iam`, `@ta/web-strategies`, and other web apps that share the TA Evidence header.