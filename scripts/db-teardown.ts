import { runRepoCli, runSync } from './utils.js';

/** Stop Postgres and remove the dev volume (`docker compose down -v`). */
export function dbTeardown(repoRoot: string): number {
  console.log('[dev] Stopping Postgres and removing dev volume…');
  const result = runSync('docker', ['compose', 'down', '-v'], repoRoot);
  if (result.error) {
    console.error('[dev] Teardown failed:', result.error.message);
    return 1;
  }
  return result.status ?? 1;
}

runRepoCli(import.meta.url, dbTeardown);
