import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  adminUsersPageCount,
  buildAdminUsersListPath,
  getAdminUsersPageSize,
  parseAdminUsersPage,
  parseAdminUsersSearchQuery,
  resolveAdminUsersPageSize,
} from './utils';

const envKey = 'IAM_ADMIN_USERS_PAGE_SIZE';

describe('getAdminUsersPageSize', () => {
  afterEach(() => {
    delete process.env[envKey];
  });

  it('defaults to 50', () => {
    expect(getAdminUsersPageSize()).toBe(50);
  });

  it('reads a valid override', () => {
    process.env[envKey] = '10';
    expect(getAdminUsersPageSize()).toBe(10);
  });

  it('caps the override at 100', () => {
    process.env[envKey] = '50000';
    expect(getAdminUsersPageSize()).toBe(100);
  });

  it('falls back when the override is invalid', () => {
    process.env[envKey] = '0';
    expect(getAdminUsersPageSize()).toBe(50);
    process.env[envKey] = 'not-a-number';
    expect(getAdminUsersPageSize()).toBe(50);
  });
});

describe('parseAdminUsersPage', () => {
  it('defaults to page 1', () => {
    expect(parseAdminUsersPage(undefined)).toBe(1);
    expect(parseAdminUsersPage('')).toBe(1);
    expect(parseAdminUsersPage('0')).toBe(1);
    expect(parseAdminUsersPage('abc')).toBe(1);
  });

  it('parses positive integers', () => {
    expect(parseAdminUsersPage('2')).toBe(2);
    expect(parseAdminUsersPage(['3'])).toBe(3);
  });
});

describe('adminUsersPageCount', () => {
  it('returns at least 1', () => {
    expect(adminUsersPageCount(0, 50)).toBe(1);
    expect(adminUsersPageCount(1, 50)).toBe(1);
    expect(adminUsersPageCount(51, 50)).toBe(2);
  });
});

describe('resolveAdminUsersPageSize', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    delete process.env[envKey];
  });

  it('uses a lower pageSize from the query', () => {
    expect(resolveAdminUsersPageSize({ pageSize: '2' })).toBe(2);
  });

  it('caps pageSize query at IAM_ADMIN_USERS_PAGE_SIZE', () => {
    process.env[envKey] = '50';
    expect(resolveAdminUsersPageSize({ pageSize: '100' })).toBe(50);
    expect(resolveAdminUsersPageSize({ pageSize: '10' })).toBe(10);
  });

  it('honors pageSize query in production when below the cap', () => {
    vi.stubEnv('NODE_ENV', 'production');
    process.env[envKey] = '10';
    expect(resolveAdminUsersPageSize({ pageSize: '2' })).toBe(2);
    expect(resolveAdminUsersPageSize({ pageSize: '20' })).toBe(10);
  });
});

describe('parseAdminUsersSearchQuery', () => {
  it('trims and drops empty values', () => {
    expect(parseAdminUsersSearchQuery(undefined)).toBeUndefined();
    expect(parseAdminUsersSearchQuery('')).toBeUndefined();
    expect(parseAdminUsersSearchQuery('   ')).toBeUndefined();
    expect(parseAdminUsersSearchQuery('  ada  ')).toBe('ada');
  });
});

describe('buildAdminUsersListPath', () => {
  it('builds list URLs with optional page, pageSize, and q', () => {
    expect(buildAdminUsersListPath()).toBe('/admin/users');
    expect(buildAdminUsersListPath({ pageSize: 1 })).toBe('/admin/users?pageSize=1');
    expect(buildAdminUsersListPath({ page: 2, pageSize: 1 })).toBe(
      '/admin/users?page=2&pageSize=1',
    );
    expect(buildAdminUsersListPath({ q: 'ada lovelace' })).toBe('/admin/users?q=ada+lovelace');
    expect(buildAdminUsersListPath({ page: 2, pageSize: 1, q: 'a' })).toBe(
      '/admin/users?q=a&pageSize=1&page=2',
    );
  });
});
