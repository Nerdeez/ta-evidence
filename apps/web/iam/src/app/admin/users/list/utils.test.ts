import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  ADMIN_USERS_SORT_FIELDS,
  adminUsersPageCount,
  adminUsersSortColumnLink,
  buildAdminUsersListPath,
  buildAdminUsersUserPath,
  getAdminUsersPageSize,
  parseAdminUsersListSort,
  parseAdminUsersPage,
  parseAdminUsersSearchQuery,
  parseAdminUsersSortForField,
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

describe('parseAdminUsersSortForField', () => {
  it('parses sort + order when the field matches', () => {
    expect(
      parseAdminUsersSortForField(
        { sort: 'created', order: 'asc' },
        ADMIN_USERS_SORT_FIELDS.created,
      ),
    ).toEqual({ sort: 'created', order: 'asc' });
    expect(
      parseAdminUsersSortForField({ sort: 'email', order: 'asc' }, ADMIN_USERS_SORT_FIELDS.created),
    ).toBeUndefined();
  });
});

describe('parseAdminUsersListSort', () => {
  it('parses supported sort fields with order', () => {
    expect(parseAdminUsersListSort({ sort: 'created', order: 'asc' })).toEqual({
      sort: 'created',
      order: 'asc',
    });
    expect(parseAdminUsersListSort({ sort: 'created', order: 'desc' })).toEqual({
      sort: 'created',
      order: 'desc',
    });
  });

  it('ignores unknown sort fields', () => {
    expect(parseAdminUsersListSort({ sort: 'name' })).toBeUndefined();
  });

  it('defaults order to desc when sort is set without order', () => {
    expect(parseAdminUsersListSort({ sort: 'created' })).toEqual({
      sort: 'created',
      order: 'desc',
    });
  });
});

describe('buildAdminUsersUserPath', () => {
  it('builds a user detail path', () => {
    expect(buildAdminUsersUserPath('abc-123')).toBe('/admin/users/abc-123');
  });

  it('encodes reserved characters in the user id', () => {
    expect(buildAdminUsersUserPath('a/b?c#d')).toBe('/admin/users/a%2Fb%3Fc%23d');
  });
});

describe('buildAdminUsersListPath', () => {
  it('builds list URLs with optional page, pageSize, q, and sort', () => {
    expect(buildAdminUsersListPath()).toBe('/admin/users');
    expect(buildAdminUsersListPath({ pageSize: 1 })).toBe('/admin/users?pageSize=1');
    expect(buildAdminUsersListPath({ page: 2, pageSize: 1 })).toBe(
      '/admin/users?pageSize=1&page=2',
    );
    expect(buildAdminUsersListPath({ q: 'ada lovelace' })).toBe('/admin/users?q=ada+lovelace');
    expect(buildAdminUsersListPath({ page: 2, pageSize: 1, q: 'a' })).toBe(
      '/admin/users?q=a&pageSize=1&page=2',
    );
    expect(buildAdminUsersListPath({ sort: 'created', order: 'asc' })).toBe(
      '/admin/users?sort=created&order=asc',
    );
    expect(
      buildAdminUsersListPath({ page: 2, pageSize: 1, q: 'a', sort: 'created', order: 'asc' }),
    ).toBe('/admin/users?q=a&sort=created&order=asc&pageSize=1&page=2');
  });
});

describe('adminUsersSortColumnLink', () => {
  const created = ADMIN_USERS_SORT_FIELDS.created;

  it('treats created desc as the active default when no sort is set', () => {
    expect(adminUsersSortColumnLink({ page: 3, q: 'a' }, created)).toEqual({
      href: '/admin/users?q=a&sort=created&order=asc',
      nextOrder: 'asc',
      order: 'desc',
    });
  });

  it('toggles the active order and resets page', () => {
    expect(adminUsersSortColumnLink({ page: 2, sort: created, order: 'asc' }, created)).toEqual({
      href: '/admin/users?sort=created&order=desc',
      nextOrder: 'desc',
      order: 'asc',
    });
  });
});
