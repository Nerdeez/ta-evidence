# @ta/shell

Shared app chrome for TA Evidence Next.js apps (site header, account menu). Depends on `@ta/auth` and `@ta/ui`; product navigation and IAM URLs live here rather than in the design-system package.

## Exports

| Import | Use |
| --- | --- |
| `@ta/shell/app-document` | `AppDocument` server component with Geist fonts, `<html>`, `<body>`, and the shared header |
| `@ta/shell/header` | `Header` server component and `HeaderProps` |
| `@ta/shell/styles` | Tailwind v4 `@source` for shell components (import in app `globals.css`) |

## Consumers

Each web app keeps its metadata and `globals.css` import in its root `layout.tsx` and renders `<AppDocument>{children}</AppDocument>`. Satellite apps use the default header (Better Auth client calls IAM); pass `headerProps` only when you need overrides such as custom sign-in paths.

Each app that renders `Header` should import both in `globals.css`:

```css
@import "@ta/ui/tailwind.css";
@import "@ta/shell/styles";
```

Shell layout and spacing (e.g. header `px-6`) live in `@ta/shell`; the styles import ensures Tailwind generates those utilities in every app.

## Local development

Root `pnpm dev` runs `turbo watch build dev`: changes under `src/` re-run this package’s `build` (`tsc`) and restart dependent app dev servers (see `turbo.json` `interruptible`). Apps always import compiled `dist/`.