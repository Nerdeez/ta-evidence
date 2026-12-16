import { dbTeardown } from './db-teardown.js';
import { orchestratorProcessEnv, runRepoCli, runSync } from './utils.js';

/** Start Postgres, apply migrations, and seed fixture data. */
export function dbPrepare(repoRoot: string): number {
  const orchestratorEnv = orchestratorProcessEnv();
  let postgresStarted = false;

  const steps: Array<{
    label: string;
    command: string;
    args: string[];
    env?: NodeJS.ProcessEnv;
  }> = [
    { label: 'Postgres', command: 'docker', args: ['compose', 'up', '-d', '--wait'] },
    {
      label: 'migrations',
      command: 'pnpm',
      args: ['db:migrate'],
      env: orchestratorEnv,
    },
    { label: 'seed', command: 'pnpm', args: ['db:seed'], env: orchestratorEnv },
  ];

  for (const step of steps) {
    console.log(`[dev] Running ${step.label}…`);
    const result = runSync(step.command, step.args, repoRoot, step.env);
    if (result.error) {
      console.error(`[dev] ${step.label} failed:`, result.error.message);
      if (postgresStarted) {
        dbTeardown(repoRoot);
      }
      return 1;
    }
    if (result.status !== 0) {
      console.error(`[dev] ${step.label} exited with code ${result.status ?? 'unknown'}`);
      if (postgresStarted) {
        dbTeardown(repoRoot);
      }
      return result.status ?? 1;
    }
    if (step.label === 'Postgres') {
      postgresStarted = true;
    }
  }

  return 0;
}

runRepoCli(import.meta.url, dbPrepare);
