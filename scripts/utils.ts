import { spawnSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { requireMonorepoRoot } from '@ta/workspace';

/** Matches `compose.yaml` postgres service and root `.env.development` defaults. */
export const LOCAL_COMPOSE_DATABASE_URL =
  'postgresql://ta_evidence:ta_evidence@localhost:15432/ta_evidence';

/** Env for migrate/seed/apps during `pnpm dev` so `.env.local` cannot redirect to another DB. */
export function orchestratorProcessEnv(): NodeJS.ProcessEnv {
  return {
    ...process.env,
    DATABASE_URL: LOCAL_COMPOSE_DATABASE_URL,
  };
}

export type RunResult = {
  status: number | null;
  signal: NodeJS.Signals | null;
  error?: Error;
};

/** Runs a command synchronously; inherits stdio. Returns exit status (1 if signal/error). */
export function runSync(
  command: string,
  args: string[],
  cwd: string,
  env: NodeJS.ProcessEnv = process.env,
): RunResult {
  const result = spawnSync(command, args, {
    cwd,
    stdio: 'inherit',
    env,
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
