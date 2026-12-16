import { spawnSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { requireMonorepoRoot } from '@ta/workspace';

export type RunResult = {
  status: number | null;
  signal: NodeJS.Signals | null;
  error?: Error;
};

/** Runs a command synchronously; inherits stdio. Returns exit status (1 if signal/error). */
export function runSync(command: string, args: string[], cwd: string): RunResult {
  const result = spawnSync(command, args, {
    cwd,
    stdio: 'inherit',
    env: process.env,
    shell: false,
  });
  if (result.error) {
    return { status: 1, signal: null, error: result.error };
  }
  return { status: result.status, signal: result.signal };
}

/** True when this module was executed directly (e.g. `tsx scripts/db-prepare.ts`). */
export function isMainModule(moduleUrl: string): boolean {
  const executed = process.argv[1];
  if (!executed) {
    return false;
  }
  return resolve(executed) === fileURLToPath(moduleUrl);
}

/** Run a repo-root CLI handler when the module is the entrypoint; no-op when imported. */
export function runRepoCli(moduleUrl: string, run: (repoRoot: string) => number): void {
  if (!isMainModule(moduleUrl)) {
    return;
  }

  try {
    const repoRoot = requireMonorepoRoot(dirname(fileURLToPath(moduleUrl)));
    process.exit(run(repoRoot));
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  }
}
