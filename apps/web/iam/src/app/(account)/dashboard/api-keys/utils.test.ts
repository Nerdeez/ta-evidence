import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  API_KEY_PLACEHOLDER,
  API_ORIGIN_ENV,
  asApiKeyDate,
  formatApiKeyCurlExample,
  formatApiKeyDate,
  formatApiKeyEnvLine,
  formatLastUsed,
  getApiQuickStartBaseUrl,
  getMaxActiveApiKeys,
  isExpired,
  partitionDashboardApiKeys,
} from './utils';

const envKey = 'IAM_MAX_ACTIVE_API_KEYS';

describe('getMaxActiveApiKeys', () => {
  afterEach(() => {
    delete process.env[envKey];
  });

  it('defaults to 5', () => {
    expect(getMaxActiveApiKeys()).toBe(5);
  });

  it('reads a valid override', () => {
    process.env[envKey] = '10';
    expect(getMaxActiveApiKeys()).toBe(10);
  });

  it('falls back when the override is invalid', () => {
    process.env[envKey] = '0';
    expect(getMaxActiveApiKeys()).toBe(5);
    process.env[envKey] = 'not-a-number';
    expect(getMaxActiveApiKeys()).toBe(5);
  });
});

describe('asApiKeyDate', () => {
  it('parses ISO strings and passes dates through', () => {
    const date = new Date('2025-01-01T00:00:00.000Z');
    expect(asApiKeyDate(date)).toBe(date);
    expect(asApiKeyDate('2025-01-01T00:00:00.000Z')?.getTime()).toBe(date.getTime());
  });

  it('returns null for missing or malformed values', () => {
    expect(asApiKeyDate(null)).toBeNull();
    expect(asApiKeyDate(undefined)).toBeNull();
    expect(asApiKeyDate('not-a-date')).toBeNull();
    expect(asApiKeyDate(new Date(Number.NaN))).toBeNull();
  });
});

describe('isExpired', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('is true when expiry is in the past', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2025-01-01'));
    expect(isExpired(new Date('2020-01-01'))).toBe(true);
    expect(isExpired('2020-01-01T00:00:00.000Z')).toBe(true);
  });

  it('is false when expiry is missing or in the future', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2025-01-01'));
    expect(isExpired(null)).toBe(false);
    expect(isExpired(new Date('2030-01-01'))).toBe(false);
  });
});

describe('formatLastUsed', () => {
  const now = new Date(2025, 5, 10, 9, 0);
  const relativeDays = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' });

  it('returns Never when the key was never used', () => {
    expect(formatLastUsed(null, now)).toBe('Never');
  });

  it('uses calendar days rather than elapsed hours', () => {
    expect(formatLastUsed(new Date(2025, 5, 10, 0, 5), now)).toBe(relativeDays.format(0, 'day'));
    expect(formatLastUsed(new Date(2025, 5, 9, 23, 55), now)).toBe(relativeDays.format(-1, 'day'));
    expect(formatLastUsed(new Date(2025, 5, 3, 12, 0), now)).toBe(relativeDays.format(-7, 'day'));
  });

  it('falls back to an absolute date after 30 days', () => {
    const date = new Date(2025, 3, 1, 12, 0);
    expect(formatLastUsed(date, now)).toBe(formatApiKeyDate(date));
  });
});

describe('getApiQuickStartBaseUrl', () => {
  // Browser Vitest pins process.env.NODE_ENV to "test" at compile time (@ta/test/vitest/ui).
  // Default https://api.ta-evidence.com applies when NODE_ENV === "production" in Next builds.
  afterEach(() => {
    delete process.env[API_ORIGIN_ENV];
    vi.unstubAllEnvs();
  });

  it('defaults to the local strategies API origin when unset', () => {
    expect(getApiQuickStartBaseUrl()).toBe('http://localhost:3002');
  });

  it('trims trailing slashes from the configured origin', () => {
    process.env[API_ORIGIN_ENV] = 'https://api.ta-evidence.com/';
    expect(getApiQuickStartBaseUrl()).toBe('https://api.ta-evidence.com');
  });
});

describe('formatApiKeyEnvLine', () => {
  it('uses the documented env var name', () => {
    expect(formatApiKeyEnvLine(API_KEY_PLACEHOLDER)).toBe('TA_EVIDENCE_API_KEY=YOUR_API_KEY');
  });
});

describe('formatApiKeyCurlExample', () => {
  it('builds a v1 security request with the x-api-key header', () => {
    const curl = formatApiKeyCurlExample({
      baseUrl: 'https://api.ta-evidence.com',
      key: API_KEY_PLACEHOLDER,
    });
    expect(curl).toContain('https://api.ta-evidence.com/v1/security?limit=1');
    expect(curl).toContain('x-api-key: YOUR_API_KEY');
  });
});

describe('partitionDashboardApiKeys', () => {
  it('splits active and expired keys', () => {
    const keys = [
      {
        id: '1',
        name: 'a',
        maskedKey: 'x*****',
        createdAt: new Date(),
        lastUsedAt: null,
        expiresAt: null,
      },
      {
        id: '2',
        name: 'b',
        maskedKey: 'y*****',
        createdAt: new Date(),
        lastUsedAt: null,
        expiresAt: new Date('2020-01-01T00:00:00.000Z'),
      },
    ];
    expect(partitionDashboardApiKeys(keys)).toEqual({
      active: [keys[0]],
      expired: [keys[1]],
    });
  });
});
