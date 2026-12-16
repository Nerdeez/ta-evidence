import { type ChildProcess, spawn } from 'node:child_process';
import { mkdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { requireMonorepoRoot } from '@ta/workspace';
import { dbPrepare } from './db-prepare.js';
import { dbTeardown } from './db-teardown.js';
import { runSync } from './utils.js';

const LOCK_RELATIVE = '.cache/dev-orchestrator.lock';
const SHUTDOWN_GRACE_MS = 8_000;

type LockFile = {
  pid: number;
  startedAt: string;
};

let appChild: ChildProcess | undefined;
let repoRoot = '';
let shuttingDown = false;

function lockPath(): string {
  return resolve(repoRoot, LOCK_RELATIVE);
}

function isProcessAlive(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

function acquireLock(): void {
  mkdirSync(resolve(repoRoot, '.cache'), { recursive: true });
  const path = lockPath();
  try {
    const raw = readFileSync(path, 'utf8');
    const existing = JSON.parse(raw) as LockFile;
    if (isProcessAlive(existing.pid)) {
      throw new Error(
        `Another dev session appears to be running (pid ${existing.pid}). Stop it or remove ${LOCK_RELATIVE} if stale.`,
      );
    }
  } catch (error) {
    if (error instanceof Error && error.message.includes('Another dev session')) {
      throw error;
    }
    // Missing or invalid lock — continue.
  }

  const lock: LockFile = { pid: process.pid, startedAt: new Date().toISOString() };
  writeFileSync(path, JSON.stringify(lock, null, 2), 'utf8');
}

function releaseLock(): void {
  try {
    unlinkSync(lockPath());
  } catch {
    // Ignore missing lock.
  }
}

function killDevApps(child: ChildProcess): void {
  if (!child.pid) {
    return;
  }

  if (process.platform === 'win32') {
    runSync('taskkill', ['/pid', String(child.pid), '/t', '/f'], repoRoot);
    return;
  }

  try {
    process.kill(-child.pid, 'SIGTERM');
  } catch {
    try {
      child.kill('SIGTERM');
    } catch {
      // Already exited.
    }
  }
}

async function shutdown(exitCode: number): Promise<void> {
  if (shuttingDown) {
    return;
  }
  shuttingDown = true;

  console.log('\n[dev] Shutting down…');

  if (appChild) {
    killDevApps(appChild);
    const deadline = Date.now() + SHUTDOWN_GRACE_MS;
    while (appChild.exitCode === null && Date.now() < deadline) {
      await delay(100);
    }
    if (appChild.exitCode === null && appChild.pid && process.platform !== 'win32') {
      try {
        process.kill(-appChild.pid, 'SIGKILL');
      } catch {
        // Ignore.
      }
    }
    appChild = undefined;
  }

  dbTeardown(repoRoot);
  releaseLock();
  process.exit(exitCode);
}

async function main(): Promise<void> {
  repoRoot = requireMonorepoRoot(dirname(fileURLToPath(import.meta.url)));
  acquireLock();

  const prepareCode = dbPrepare(repoRoot);
  if (prepareCode !== 0) {
    releaseLock();
    process.exit(prepareCode);
  }

  console.log('[dev] Starting apps (turbo run dev)…');

  appChild = spawn('pnpm', ['exec', 'turbo', 'run', 'dev'], {
    cwd: repoRoot,
    stdio: 'inherit',
    env: process.env,
    shell: false,
    detached: process.platform !== 'win32',
  });

  appChild.on('exit', (code, signal) => {
    if (shuttingDown) {
      return;
    }
    const exitCode = signal ? 1 : (code ?? 1);
    void shutdown(exitCode);
  });

  process.on('SIGINT', () => {
    void shutdown(130);
  });
  process.on('SIGTERM', () => {
    void shutdown(143);
  });
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  if (repoRoot) {
    releaseLock();
  }
  process.exit(1);
});
