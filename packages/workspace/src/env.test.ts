import { describe, expect, it } from 'vitest';

import { repoEnvFileNames } from './env.js';

describe('repoEnvFileNames', () => {
  it('orders development files like Next.js (lowest precedence first)', () => {
    expect(repoEnvFileNames('development')).toEqual([
      '.env',
      '.env.development',
      '.env.local',
      '.env.development.local',
    ]);
  });

  it('orders test and production files', () => {
    expect(repoEnvFileNames('test')).toEqual(['.env', '.env.test', '.env.test.local']);
    expect(repoEnvFileNames('production')).toEqual([
      '.env',
      '.env.production',
      '.env.production.local',
    ]);
  });
});
