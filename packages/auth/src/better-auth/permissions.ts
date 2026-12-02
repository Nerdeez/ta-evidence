/**
 * Better Auth admin access control: IAM roles and future data-portal (q10) permissions.
 */
import { createAccessControl } from 'better-auth/plugins/access';
import { adminAc, defaultStatements, userAc } from 'better-auth/plugins/admin/access';

const statement = {
  ...defaultStatements,
  q10: ['list', 'read', 'upload', 'delete'],
} as const;

export const ac = createAccessControl(statement);

/** Default signup role — no admin or data-portal access. */
export const userRole = ac.newRole({
  ...userAc.statements,
});

/** Full user/session admin (IAM). */
export const adminRole = ac.newRole({
  ...adminAc.statements,
});

/** Q10 data portal — enforced in a separate app in a later track. */
export const dataPortalRole = ac.newRole({
  q10: ['list', 'read', 'upload', 'delete'],
});

export const authRoles = {
  user: userRole,
  admin: adminRole,
  dataPortal: dataPortalRole,
} as const;

/** Permission to access admin user-management routes (e.g. `/admin/users`). */
export const adminUsersListPermission = {
  user: ['list'] as const,
};
