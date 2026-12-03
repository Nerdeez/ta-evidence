/**
 * Better Auth access control (roles) and permission checks for IAM and data portal.
 */
import { APIError } from 'better-auth';
import { createAccessControl } from 'better-auth/plugins/access';
import { adminAc, defaultStatements, userAc } from 'better-auth/plugins/admin/access';

import type { AuthSession } from './next.auth.js';
import type { RequireSessionOptions } from './session.js';

const statement = {
  ...defaultStatements,
  q10: ['list', 'read', 'upload', 'delete'],
} as const;

export type AuthPermissions = {
  [K in keyof typeof statement]?: (typeof statement)[K][number][];
};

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

/** `APIError` body code when {@link requirePermission} denies access. */
export const MISSING_REQUIRED_PERMISSIONS_CODE = 'MISSING_REQUIRED_PERMISSIONS';

function toPermissionBody(permissions: AuthPermissions): Record<string, string[]> {
  const body: Record<string, string[]> = {};
  for (const [resource, actions] of Object.entries(permissions)) {
    if (actions && actions.length > 0) {
      body[resource] = [...actions];
    }
  }
  return body;
}

/** Human-readable list of required permissions (e.g. `user:list`, `q10:upload`). */
export function formatRequiredPermissions(permissions: AuthPermissions): string {
  const parts: string[] = [];
  for (const [resource, actions] of Object.entries(permissions)) {
    if (actions?.length) {
      for (const action of actions) {
        parts.push(`${resource}:${action}`);
      }
    }
  }
  return parts.join(', ');
}

function missingPermissionsError(permissions: AuthPermissions): APIError {
  const required = formatRequiredPermissions(permissions);
  return APIError.from('FORBIDDEN', {
    code: MISSING_REQUIRED_PERMISSIONS_CODE,
    message: required
      ? `Missing required permissions: ${required}`
      : 'Missing required permissions',
  });
}

/** Whether `userId` has the given Better Auth permission set. */
export async function userHasPermission(
  userId: string,
  permissions: AuthPermissions,
): Promise<boolean> {
  const { auth } = await import('./next.auth.js');
  const result = await auth.api.userHasPermission({
    body: {
      userId,
      permissions: toPermissionBody(permissions),
    },
  });
  return result.success;
}

/** Whether the current verified session has the given permissions. */
export async function canPermission(permissions: AuthPermissions): Promise<boolean> {
  const { getServerSession } = await import('./session.js');
  const session = await getServerSession();
  if (!session?.user.emailVerified) {
    return false;
  }
  return userHasPermission(session.user.id, permissions);
}

/**
 * Requires a verified session and the given permissions.
 * Unauthenticated / unverified users are handled by {@link requireSession}.
 * On denial throws {@link APIError} (`FORBIDDEN`, {@link MISSING_REQUIRED_PERMISSIONS_CODE}).
 */
export async function requirePermission(
  permissions: AuthPermissions,
  options: RequireSessionOptions = {},
): Promise<AuthSession> {
  const { requireSession } = await import('./session.js');
  const session = await requireSession(options);

  if (!(await userHasPermission(session.user.id, permissions))) {
    throw missingPermissionsError(permissions);
  }

  return session;
}

/** Whether `error` is from {@link requirePermission} when permissions were not met. */
export function isMissingRequiredPermissionsError(error: unknown): boolean {
  return (
    error instanceof APIError &&
    error.status === 'FORBIDDEN' &&
    error.body?.code === MISSING_REQUIRED_PERMISSIONS_CODE
  );
}
