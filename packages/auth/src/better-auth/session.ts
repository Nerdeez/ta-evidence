/** Next.js session helpers (Better Auth + App Router). */

import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { type AuthSession, auth } from './next.auth.js';
import { adminUsersListPermission } from './permissions.js';

const DEFAULT_LOGIN_PATH = '/login';
const DEFAULT_VERIFY_EMAIL_PATH = '/verify-email';
const DEFAULT_ADMIN_FORBIDDEN_PATH = '/dashboard';

export type RequireSessionOptions = {
  loginPath?: string;
  verifyEmailPath?: string;
};

/** Current Better Auth session from request cookies, or `null` when absent or lookup fails. */
export async function getServerSession(): Promise<AuthSession | null> {
  try {
    return await auth.api.getSession({
      headers: await headers(),
    });
  } catch {
    return null;
  }
}

/**
 * Returns the session or redirects: no session → login, unverified email → verify-email.
 * For protected Next.js layouts and server actions.
 */
export async function requireSession(options: RequireSessionOptions = {}): Promise<AuthSession> {
  const loginPath = options.loginPath ?? DEFAULT_LOGIN_PATH;
  const verifyEmailPath = options.verifyEmailPath ?? DEFAULT_VERIFY_EMAIL_PATH;

  const session = await getServerSession();
  if (!session) {
    redirect(loginPath);
  }

  const { user } = session;
  if (!user.emailVerified) {
    redirect(verifyEmailPath);
  }

  return session;
}

export type RequireAdminSessionOptions = RequireSessionOptions & {
  /** Where to send authenticated users without admin user-list permission. */
  forbiddenPath?: string;
};

/**
 * Requires a verified session and permission to list users (admin IAM).
 * Unauthenticated users go to login; non-admins go to `forbiddenPath` (default `/dashboard`).
 */
export async function requireAdminSession(
  options: RequireAdminSessionOptions = {},
): Promise<AuthSession> {
  const session = await requireSession(options);
  const forbiddenPath = options.forbiddenPath ?? DEFAULT_ADMIN_FORBIDDEN_PATH;

  // Omit `headers`: when present, Better Auth ignores `userId` and re-resolves the session.
  const permission = await auth.api.userHasPermission({
    body: {
      userId: session.user.id,
      permissions: {
        user: [...adminUsersListPermission.user],
      },
    },
  });

  if (!permission.success) {
    redirect(forbiddenPath);
  }

  return session;
}
