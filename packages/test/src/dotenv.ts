import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { loadRepoDotenv, requireMonorepoRoot } from '@ta/workspace';
import { parse } from 'dotenv';

/** Loads the repository root `.env*` stack (does not override variables already in `process.env`). */
export function loadMonorepoDotenv(packageRoot: string): void {
  const repoRoot = requireMonorepoRoot(packageRoot);
  loadRepoDotenv(repoRoot);
}

export type LoadAppE2eDotenvOptions = {
  /**
   * Env keys present before Playwright config runs (shell / CI exports). These are never
   * overwritten by `.env.e2e*`. Other keys from e2e files override repo `.env.development`.
   */
  pinnedKeys?: ReadonlySet<string>;
};

/**
 * Loads optional Playwright / e2e env files at the app root (next to `playwright.config.ts`):
 * - `.env.e2e` — committed defaults (e.g. Portless `https://*.localhost`)
 * - `.env.e2e.local` — overrides for a machine or branch (gitignored)
 *
 * Precedence (lowest to highest): repo root `.env*` (load separately) → `.env.e2e` → `.env.e2e.local`
 * → variables already in `process.env` at config startup (`pinnedKeys`).
 */
export function loadAppE2eDotenv(appRoot: string, options: LoadAppE2eDotenvOptions = {}): void {
  const e2e = resolve(appRoot, '.env.e2e');
  const e2eLocal = resolve(appRoot, '.env.e2e.local');
  const pinned = options.pinnedKeys ?? new Set<string>();

  const fromFile: Record<string, string> = {};

  if (existsSync(e2e)) {
    Object.assign(fromFile, parse(readFileSync(e2e, 'utf8')));
  }
  if (existsSync(e2eLocal)) {
    Object.assign(fromFile, parse(readFileSync(e2eLocal, 'utf8')));
  }

  for (const [key, value] of Object.entries(fromFile)) {
    if (pinned.has(key)) {
      continue;
    }
    process.env[key] = value;
  }
}
