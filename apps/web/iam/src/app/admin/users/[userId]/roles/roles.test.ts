import { describe, expect, it } from 'vitest';

import {
  buildRolesPayload,
  formatRolesDisplay,
  optionalRoleSelection,
  parseStoredRoles,
  validateRoleChange,
} from './roles';

describe('parseStoredRoles', () => {
  it('defaults empty to user', () => {
    expect(parseStoredRoles(null)).toEqual(['user']);
    expect(parseStoredRoles('')).toEqual(['user']);
  });

  it('splits comma-separated roles', () => {
    expect(parseStoredRoles('admin,dataManager')).toEqual(['admin', 'dataManager']);
    expect(parseStoredRoles('user, admin')).toEqual(['user', 'admin']);
  });
});

describe('optionalRoleSelection', () => {
  it('detects optional roles', () => {
    expect(optionalRoleSelection('admin')).toEqual({ admin: true, dataManager: false });
    expect(optionalRoleSelection('user,dataManager')).toEqual({
      admin: false,
      dataManager: true,
    });
  });

});

describe('buildRolesPayload', () => {
  it('always includes user', () => {
    expect(buildRolesPayload({ admin: false, dataManager: false })).toEqual(['user']);
    expect(buildRolesPayload({ admin: true, dataManager: true })).toEqual([
      'user',
      'admin',
      'dataManager',
    ]);
  });
});

describe('formatRolesDisplay', () => {
  it('joins roles for display', () => {
    expect(formatRolesDisplay('user,admin')).toBe('user, admin');
  });

});

describe('validateRoleChange', () => {
  const base = {
    actorId: 'a',
    targetUserId: 'b',
    currentRoles: ['user', 'admin'],
    nextRoles: ['user'],
  };

  it('allows admins to change other users', () => {
    expect(validateRoleChange(base)).toEqual({ ok: true });
  });

  it('blocks removing own admin role', () => {
    expect(
      validateRoleChange({
        ...base,
        actorId: 'a',
        targetUserId: 'a',
      }),
    ).toEqual({ ok: false, error: 'You cannot remove your own admin role.' });
  });

  it('allows self save when admin stays checked', () => {
    expect(
      validateRoleChange({
        actorId: 'a',
        targetUserId: 'a',
        currentRoles: ['user', 'admin'],
        nextRoles: ['user', 'admin', 'dataManager'],
      }),
    ).toEqual({ ok: true });
  });
});