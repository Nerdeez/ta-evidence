import { spawn } from 'node:child_process';
import { resolve } from 'node:path';
import { runRepoCli, runSync } from './utils.js';

const port = '443';
const site = 'ta-evidence';
const account = `account.${site}`;
const api = `api.${site}`;
const origin = (name: string) => `https://${name}.localhost`;

export const devOrigins = {
  NEXT_PUBLIC_WEB_STRATEGIES_URL: origin(site),
  BETTER_AUTH_URL: origin(account),
  NEXT_PUBLIC_API_STRATEGIES_URL: origin(api),
  BETTER_AUTH_COOKIE_DOMAIN: `${site}.localhost`,
};

function proxyEnv(repoRoot: string): NodeJS.ProcessEnv {
  return {
    ...process.env,
    PORTLESS_STATE_DIR: resolve(repoRoot, '.cache/portless'),
    PORTLESS_TLD: 'localhost',
    PORTLESS_PORT: port,
    PORTLESS_HTTPS: '1',
    PORTLESS_UNPRIVILEGED: '1',
    PORTLESS_SYNC_HOSTS: '0',
    PORTLESS_LAN: '0',
    PORTLESS_WILDCARD: '0',
  };
}

export function startDevProxy(repoRoot: string) {
  const env = proxyEnv(repoRoot);
  for (const [name, upstream] of [
    [site, '3000'],
    [account, '3001'],
    [api, '3002'],
  ]) {
    const result = runSync('pnpm', ['exec', 'portless', 'alias', name, upstream], repoRoot, env);
    if (result.status !== 0) {
      throw new Error(`Could not register the Portless route for ${name}.`, {
        cause: result.error,
      });
    }
  }

  console.log(`[dev] Site: ${origin(site)} · Account: ${origin(account)} · API: ${origin(api)}`);

  return spawn(
    'pnpm',
    ['exec', 'portless', 'proxy', 'start', '--foreground', '--unprivileged', '--https'],
    { cwd: repoRoot, env, stdio: 'inherit', detached: process.platform !== 'win32' },
  );
}

runRepoCli(import.meta.url, (repoRoot) => {
  const result = runSync('pnpm', ['exec', 'portless', 'trust'], repoRoot, proxyEnv(repoRoot));
  if (result.error) {
    throw result.error;
  }
  return result.status ?? 1;
});
