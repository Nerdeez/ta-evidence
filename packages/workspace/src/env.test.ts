import { describe, expect, it } from 'vitest';

import {
  collectPublicOrigins,
  getPublicOrigin,
  listPublicOriginValues,
  normalizePublicOrigin,
  repoEnvFileNames,
} from './env.js';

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

describe('public origins', () => {
  it('normalizes trailing slashes', () => {
    expect(normalizePublicOrigin('https://data.example.com/')).toBe('https://data.example.com');
  });

  it('collects values by prefix', () => {
    const env = {
      NEXT_PUBLIC_ORIGIN_SITE: 'https://ta-evidence.localhost',
      NEXT_PUBLIC_ORIGIN_DATA: 'https://data.ta-evidence.localhost/',
      UNRELATED: 'ignored',
      NEXT_PUBLIC_ORIGIN_: '',
    };
    expect(collectPublicOrigins(env)).toEqual({
      SITE: 'https://ta-evidence.localhost',
      DATA: 'https://data.ta-evidence.localhost',
    });
    expect(listPublicOriginValues(env)).toEqual([
      'https://ta-evidence.localhost',
      'https://data.ta-evidence.localhost',
    ]);
  });

  it('getPublicOrigin reads a surface case-insensitively', () => {
    expect(
      getPublicOrigin('data', {
        NEXT_PUBLIC_ORIGIN_DATA: 'https://data.ta-evidence.localhost',
      }),
    ).toBe('https://data.ta-evidence.localhost');
  });
});
