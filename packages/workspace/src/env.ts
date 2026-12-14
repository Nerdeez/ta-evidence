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
