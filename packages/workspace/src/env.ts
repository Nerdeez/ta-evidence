import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { parse } from 'dotenv';

import { findMonorepoRoot } from './root.js';

/**
 * Env files at the repo root, lowest precedence first (later files override earlier within the merge).
 * Matches `@next/env` load order: `.env.<mode>.local`, `.env.local` (not in test), `.env.<mode>`, `.env`.
 */
export function repoEnvFileNames(nodeEnv = process.env['NODE_ENV']): string[] {
  if (nodeEnv === 'test') {
    return ['.env.test', '.env.test.local', '.env'];
  }

  if (nodeEnv === 'production') {
    return ['.env.production', '.env', '.env.local', '.env.production.local'];
  }

  return ['.env.development', '.env', '.env.local', '.env.development.local'];
}

function mergeRepoEnvFiles(repoRoot: string, nodeEnv?: string): Record<string, string> {
  const merged: Record<string, string> = {};

  for (const name of repoEnvFileNames(nodeEnv)) {
    const path = resolve(repoRoot, name);
    if (!existsSync(path)) {
      continue;
    }
    Object.assign(merged, parse(readFileSync(path, 'utf8')));
  }

  return merged;
}

/**
 * Loads repository root env files when present (aligned with Next.js layering).
 * Variables already in `process.env` (shell / CI) are not overwritten.
 */
export function loadRepoDotenv(startDir: string): void {
  const repoRoot = findMonorepoRoot(startDir);
  if (!repoRoot) {
    return;
  }

  const merged = mergeRepoEnvFiles(repoRoot);

  for (const [key, value] of Object.entries(merged)) {
    if (process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

/** Loads repository root env walking up from the calling module’s directory (`import.meta.url`). */
export function loadRepoDotenvFromModule(moduleUrl: string): void {
  loadRepoDotenv(dirname(fileURLToPath(moduleUrl)));
}

/** Prefix for public browser origins (`NEXT_PUBLIC_ORIGIN_<SURFACE>`). */
export const PUBLIC_ORIGIN_ENV_PREFIX = 'NEXT_PUBLIC_ORIGIN_';

let committedPublicOriginsHydrated = false;

/**
 * Fills unset `NEXT_PUBLIC_ORIGIN_*` from committed `.env.development`.
 * `next build` uses production env files and skips `.env.development`; local monorepo
 * builds still need those non-secret defaults until deploy env is configured.
 */
export function hydratePublicOriginsFromDevelopment(startDir = process.cwd()): void {
  if (committedPublicOriginsHydrated) {
    return;
  }
  committedPublicOriginsHydrated = true;

  const repoRoot = findMonorepoRoot(startDir);
  if (!repoRoot) {
    return;
  }

  const devFile = resolve(repoRoot, '.env.development');
  if (!existsSync(devFile)) {
    return;
  }

  const fromDevelopment = parse(readFileSync(devFile, 'utf8'));
  for (const [key, value] of Object.entries(fromDevelopment)) {
    if (
      key.startsWith(PUBLIC_ORIGIN_ENV_PREFIX) &&
      value?.trim() &&
      process.env[key] === undefined
    ) {
      process.env[key] = value;
    }
  }
}

export function normalizePublicOrigin(url: string): string {
  return url.trim().replace(/\/$/, '');
}

/**
 * Collects every set `NEXT_PUBLIC_ORIGIN_*` value from `env`.
 * Keys are the surface suffix (e.g. `DATA` → `NEXT_PUBLIC_ORIGIN_DATA`).
 */
export function collectPublicOrigins(env: NodeJS.ProcessEnv = process.env): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(env)) {
    if (!key.startsWith(PUBLIC_ORIGIN_ENV_PREFIX) || !value?.trim()) {
      continue;
    }
    const surface = key.slice(PUBLIC_ORIGIN_ENV_PREFIX.length);
    if (!surface) {
      continue;
    }
    out[surface] = normalizePublicOrigin(value);
  }
  return out;
}

/** Distinct origin URLs from all `NEXT_PUBLIC_ORIGIN_*` variables. */
export function listPublicOriginValues(env: NodeJS.ProcessEnv = process.env): string[] {
  if (env === process.env) {
    hydratePublicOriginsFromDevelopment();
  }
  return [...new Set(Object.values(collectPublicOrigins(env)))];
}

/** Reads `NEXT_PUBLIC_ORIGIN_<SURFACE>` (case-insensitive surface). */
export function getPublicOrigin(surface: string, env: NodeJS.ProcessEnv = process.env): string {
  const key = `${PUBLIC_ORIGIN_ENV_PREFIX}${surface.toUpperCase()}`;
  let raw = env[key]?.trim();
  if (!raw && env === process.env) {
    hydratePublicOriginsFromDevelopment();
    raw = process.env[key]?.trim();
  }
  if (!raw) {
    throw new Error(`Missing ${key}. Add it to \`.env.development\` at the repository root.`);
  }
  return normalizePublicOrigin(raw);
}
