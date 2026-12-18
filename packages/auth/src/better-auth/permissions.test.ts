import { describe, expect, it } from 'vitest';

import { ac, adminRole, authRoles, dataManagerRole, userRole } from './permissions.js';

describe('auth permissions', () => {
  it('grants admins user list permission', () => {
    expect(adminRole.authorize({ user: ['list'] }).success).toBe(true);
  });

  it('denies default users user list permission', () => {
    expect(userRole.authorize({ user: ['list'] }).success).toBe(false);
  });

  it('exposes dataManager q10 upload without admin user powers', () => {
    expect(dataManagerRole.authorize({ q10: ['upload'] }).success).toBe(true);
    expect(dataManagerRole.authorize({ user: ['list'] }).success).toBe(false);
  });

  it('grants data app nav to dataManager via q10 list and to admin via user list', () => {
    expect(dataManagerRole.authorize({ q10: ['list'] }).success).toBe(true);
    expect(adminRole.authorize({ q10: ['list'] }).success).toBe(false);
    expect(adminRole.authorize({ user: ['list'] }).success).toBe(true);
    expect(userRole.authorize({ q10: ['list'] }).success).toBe(false);
  });

  it('registers user, admin, and dataManager roles on the access controller', () => {
    expect(Object.keys(authRoles).sort()).toEqual(['admin', 'dataManager', 'user']);
    expect(ac).toBeDefined();
  });
});
