# @ta/workspace

## Exports

| API | Use |
|-----|-----|
| `findMonorepoRoot` | Walk up from a directory until `pnpm-workspace.yaml` |
| `requireMonorepoRoot` | Same, throws if not inside the workspace |
| `loadRepoDotenv` | Load root `.env.development`, `.env`, and optional `.env.local` (skips missing files; does not override `process.env`) |
| `repoEnvFileNames` | Ordered env filenames for the current `NODE_ENV` (same layering as Next.js) |
