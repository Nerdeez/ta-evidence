import { describe, expect, it } from 'vitest';

import { canImpersonateUser } from './impersonate';

describe('canImpersonateUser', () => {
  it('denies self-impersonation', () => {
    expect(canImpersonateUser('same-id', { id: 'same-id', role: 'user' })).toBe(false);
  });

  it('allows impersonating a regular user', () => {
    expect(canImpersonateUser('admin-id', { id: 'user-id', role: 'user' })).toBe(true);
  });

  it('denies impersonating users with the admin role', () => {
    expect(canImpersonateUser('admin-id', { id: 'other-admin', role: 'admin' })).toBe(false);
    expect(
      canImpersonateUser('admin-id', {
        id: 'other-admin',
        role: 'user,admin',
      }),
    ).toBe(false);
  });
});
