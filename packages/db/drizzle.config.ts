import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadRepoDotenv } from '@ta/workspace';
import { defineConfig } from 'drizzle-kit';

const packageDir = fileURLToPath(new URL('.', import.meta.url));
const repoRoot = resolve(packageDir, '../../');

loadRepoDotenv(repoRoot);

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error(
    'DATABASE_URL is not set. See `.env.development` at the repository root (or override in `.env`).',
  );
}

export default defineConfig({
  dialect: 'postgresql',
  schema: './src/schema/index.ts',
  out: './drizzle',
  dbCredentials: {
    url: databaseUrl,
  },
});
