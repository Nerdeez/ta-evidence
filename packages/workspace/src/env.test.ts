import { describe, expect, it } from 'vitest';

import { repoEnvFileNames } from './env.js';

describe('repoEnvFileNames', () => {
  it('orders development files like Next.js (lowest precedence first)', () => {
    expect(repoEnvFileNames('development')).toEqual([
      '.env.development',
      '.env',
      '.env.local',
      '.env.development.local',
    ]);
  });

  it('orders test and production files', () => {
    expect(repoEnvFileNames('test')).toEqual(['.env.test', '.env.test.local', '.env']);
    expect(repoEnvFileNames('production')).toEqual([
      '.env.production',
      '.env',
      '.env.local',
      '.env.production.local',
    ]);
  });
});
