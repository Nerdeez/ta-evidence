import { afterEach, describe, expect, it } from 'vitest';

import { adminUsersPageCount, getAdminUsersPageSize, parseAdminUsersPage } from './utils';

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
