import { runRepoCli, runSync } from './utils.js';

/** Start Postgres, apply migrations, and seed fixture data. */
export function dbPrepare(repoRoot: string): number {
  const steps: Array<{ label: string; command: string; args: string[] }> = [
    { label: 'Postgres', command: 'docker', args: ['compose', 'up', '-d', '--wait'] },
    { label: 'migrations', command: 'pnpm', args: ['db:migrate'] },
    { label: 'seed', command: 'pnpm', args: ['db:seed'] },
  ];

  for (const step of steps) {
    console.log(`[dev] Running ${step.label}…`);
    const result = runSync(step.command, step.args, repoRoot);
    if (result.error) {
      console.error(`[dev] ${step.label} failed:`, result.error.message);
      return 1;
    }
    if (result.status !== 0) {
      console.error(`[dev] ${step.label} exited with code ${result.status ?? 'unknown'}`);
      return result.status ?? 1;
    }
  }

  return 0;
}

runRepoCli(import.meta.url, dbPrepare);
