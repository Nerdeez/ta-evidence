import { type ChildProcess, spawn } from 'node:child_process';
import { closeSync, mkdirSync, openSync, readFileSync, unlinkSync, writeSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { requireMonorepoRoot } from '@ta/workspace';
import { dbPrepare } from './db-prepare.js';
import { dbTeardown } from './db-teardown.js';
import { devOrigins, startDevProxy } from './portless.js';
import { orchestratorProcessEnv, runSync } from './utils.js';

const LOCK_RELATIVE = '.cache/dev-orchestrator.lock';
const SHUTDOWN_GRACE_MS = 8_000;

type LockFile = {
  pid: number;
  startedAt: string;
};

let appChild: ChildProcess | undefined;
let proxyChild: ChildProcess | undefined;
let repoRoot = '';
let shuttingDown = false;
let lockAcquired = false;
let databasePrepared = false;

function lockPath(): string {
  return resolve(repoRoot, LOCK_RELATIVE);
}

function isNodeError(error: unknown): error is NodeJS.ErrnoException {
  return error instanceof Error && 'code' in error;
}

function isProcessAlive(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

function writeLockFile(path: string): void {
  const lock: LockFile = { pid: process.pid, startedAt: new Date().toISOString() };
  const content = JSON.stringify(lock, null, 2);
  const fd = openSync(path, 'wx');
  try {
    writeSync(fd, content, 'utf8');
  } finally {
    closeSync(fd);
  }
}

function acquireLock(): void {
  mkdirSync(resolve(repoRoot, '.cache'), { recursive: true });
  const path = lockPath();

  const claimExclusive = (): void => {
    try {
      writeLockFile(path);
      lockAcquired = true;
    } catch (error) {
      if (!isNodeError(error) || error.code !== 'EEXIST') {
        throw error;
      }

      let existing: LockFile;
      try {
        existing = JSON.parse(readFileSync(path, 'utf8')) as LockFile;
      } catch {
        throw new Error(
          `Invalid dev lock at ${LOCK_RELATIVE}. Stop other dev sessions or remove the file if no \`pnpm dev\` is running.`,
        );
      }

      if (isProcessAlive(existing.pid)) {
        throw new Error(
          `Another dev session appears to be running (pid ${existing.pid}). Stop it or remove ${LOCK_RELATIVE} if stale.`,
        );
      }

      try {
        unlinkSync(path);
      } catch {
        throw new Error(
          `Could not clear stale dev lock at ${LOCK_RELATIVE}. Remove it manually and retry.`,
        );
      }

      try {
        writeLockFile(path);
        lockAcquired = true;
      } catch (retryError) {
        if (isNodeError(retryError) && retryError.code === 'EEXIST') {
          throw new Error(
            `Another dev session started concurrently. Stop the other session or retry in a moment.`,
          );
        }
        throw retryError;
      }
    }
  };

  claimExclusive();
}

function releaseLock(): void {
  if (!lockAcquired) {
    return;
  }

  try {
    const raw = readFileSync(lockPath(), 'utf8');
    const existing = JSON.parse(raw) as LockFile;
    if (existing.pid !== process.pid) {
      return;
    }
    unlinkSync(lockPath());
  } catch {
    // Missing or unreadable lock — nothing to release.
  } finally {
    lockAcquired = false;
  }
}

function stopChild(child: ChildProcess, signal: NodeJS.Signals): void {
  if (!child.pid) {
    return;
  }

  if (process.platform === 'win32') {
    runSync('taskkill', ['/pid', String(child.pid), '/t', '/f'], repoRoot);
    return;
  }

  try {
    process.kill(-child.pid, signal);
  } catch {
    try {
      child.kill(signal);
    } catch {
      // Already exited.
    }
  }
}

function childRunning(child: ChildProcess): boolean {
  return Boolean(child.pid) && child.exitCode === null && child.signalCode === null;
}

async function shutdown(exitCode: number): Promise<void> {
  if (shuttingDown) {
    return;
  }
  shuttingDown = true;

  console.log('\n[dev] Shutting down…');

  const children = [proxyChild, appChild].filter((child) => child !== undefined);
  for (const child of children) {
    stopChild(child, 'SIGTERM');
  }
  const deadline = Date.now() + SHUTDOWN_GRACE_MS;
  while (children.some(childRunning) && Date.now() < deadline) {
    await delay(100);
  }
  for (const child of children.filter(childRunning)) {
    stopChild(child, 'SIGKILL');
  }

  let finalCode = exitCode;
  if (databasePrepared) {
    const teardownCode = dbTeardown(repoRoot);
    if (exitCode === 0 && teardownCode !== 0) {
      console.error(`[dev] Teardown exited with code ${teardownCode}`);
      finalCode = teardownCode;
    }
  }

  releaseLock();
  process.exit(finalCode);
}

function watchChild(child: ChildProcess, label: string, exitCode: (code: number | null) => number) {
  child.on('exit', (code) => {
    if (!shuttingDown) {
      void shutdown(exitCode(code));
    }
  });
  child.on('error', (error) => {
    if (!shuttingDown) {
      console.error(`[dev] Failed to start ${label}:`, error.message);
      void shutdown(1);
    }
  });
}

async function main(): Promise<void> {
  repoRoot = requireMonorepoRoot(dirname(fileURLToPath(import.meta.url)));
  acquireLock();

  const prepareCode = dbPrepare(repoRoot);
  if (prepareCode !== 0) {
    releaseLock();
    process.exit(prepareCode);
  }
  databasePrepared = true;

  process.on('SIGINT', () => void shutdown(130));
  process.on('SIGTERM', () => void shutdown(143));
  process.on('SIGHUP', () => void shutdown(129));

  proxyChild = startDevProxy(repoRoot);
  watchChild(proxyChild, 'Portless', (code) => {
    console.error('[dev] The Portless proxy exited unexpectedly.');
    return code || 1;
  });

  console.log('[dev] Starting apps (turbo watch build dev)…');

  appChild = spawn('pnpm', ['exec', 'turbo', 'watch', 'build', 'dev'], {
    cwd: repoRoot,
    stdio: 'inherit',
    env: { ...orchestratorProcessEnv(), ...devOrigins },
    shell: false,
    detached: process.platform !== 'win32',
  });
  watchChild(appChild, 'apps', (code) => code ?? 1);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  void shutdown(1);
});
