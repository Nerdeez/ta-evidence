import { describe, expect, it } from 'vitest';

import { ac, adminRole, authRoles, dataPortalRole, userRole } from './permissions.js';

describe('auth permissions', () => {
  it('grants admins user list permission', () => {
    expect(adminRole.authorize({ user: ['list'] }).success).toBe(true);
  });

  it('denies default users user list permission', () => {
    expect(userRole.authorize({ user: ['list'] }).success).toBe(false);
  });

  it('exposes dataPortal q10 upload without admin user powers', () => {
    expect(dataPortalRole.authorize({ q10: ['upload'] }).success).toBe(true);
    expect(dataPortalRole.authorize({ user: ['list'] }).success).toBe(false);
  });

  it('registers user, admin, and dataPortal roles on the access controller', () => {
    expect(Object.keys(authRoles).sort()).toEqual(['admin', 'dataPortal', 'user']);
    expect(ac).toBeDefined();
  });
});
