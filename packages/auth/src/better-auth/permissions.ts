/**
 * Better Auth access control (roles) and permission checks for IAM and data portal.
 */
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

/** Default signup role — no admin or data-manager access. */
export const userRole = ac.newRole({
  ...userAc.statements,
});

/** Full user/session admin (IAM). */
export const adminRole = ac.newRole({
  ...adminAc.statements,
});

/** Q10 data workflows — enforced in `@ta/web-data`. */
export const dataManagerRole = ac.newRole({
  q10: ['list', 'read', 'upload', 'delete'],
});

const dataAppQ10Permission = { q10: ['list'] } satisfies AuthPermissions;
const dataAppAdminPermission = { user: ['list'] } satisfies AuthPermissions;

/** Whether the current verified session may use the data manager app (Q10 role or IAM admin). */
export async function canAccessDataApp(): Promise<boolean> {
  return (
    (await canPermission(dataAppQ10Permission)) ||
    (await canPermission(dataAppAdminPermission))
  );
}

/**
 * Requires a verified session and data-app access (data manager or admin).
 * Defaults sign-in paths to `@ta/web-iam` so satellite apps can call this without extra options.
 */
export async function requireDataAppAccess(
  options: RequireSessionOptions = {},
): Promise<AuthSession> {
  const { getAuthBaseUrl } = await import('./config.js');
  const { requireSession } = await import('./session.js');
  const base = getAuthBaseUrl();
  const session = await requireSession({
    loginPath: options.loginPath ?? `${base}/login`,
    verifyEmailPath: options.verifyEmailPath ?? `${base}/verify-email`,
    ...options,
  });

  if (
    !(await userHasPermission(session.user.id, dataAppQ10Permission)) &&
    !(await userHasPermission(session.user.id, dataAppAdminPermission))
  ) {
    const { forbidden } = await import('next/navigation');
    forbidden();
  }

  return session;
}

export const authRoles = {
  user: userRole,
  admin: adminRole,
  dataManager: dataManagerRole,
} as const;

function toPermissionBody(permissions: AuthPermissions): Record<string, string[]> {
  const body: Record<string, string[]> = {};
  for (const [resource, actions] of Object.entries(permissions)) {
    if (actions && actions.length > 0) {
      body[resource] = [...actions];
    }
  }
  return body;
}

/** Whether `userId` has the given Better Auth permission set. */
export async function userHasPermission(
  userId: string,
  permissions: AuthPermissions,
): Promise<boolean> {
  const { auth } = await import('./next.auth.js');
  // Omit `headers`: when present, Better Auth ignores `userId` and re-resolves the session.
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
 * On denial calls Next's `forbidden()` (HTTP 403, renders the app's `forbidden.tsx`); the app's
 * Next config must enable `experimental.authInterrupts` (see `@ta/next`).
 */
export async function requirePermission(
  permissions: AuthPermissions,
  options: RequireSessionOptions = {},
): Promise<AuthSession> {
  const { requireSession } = await import('./session.js');
  const session = await requireSession(options);

  if (!(await userHasPermission(session.user.id, permissions))) {
    const { forbidden } = await import('next/navigation');
    forbidden();
  }

  return session;
}
