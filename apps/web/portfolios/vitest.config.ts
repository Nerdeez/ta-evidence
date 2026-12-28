import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createNodeVitestConfig } from '@ta/test/vitest/node';

const packageRoot = path.dirname(fileURLToPath(import.meta.url));
const config = createNodeVitestConfig({ packageRoot });

export default {
  ...config,
  // PGlite's first startup and migration can exceed 10s alongside parallel builds.
  test: { ...config.test, hookTimeout: 30_000 },
};
