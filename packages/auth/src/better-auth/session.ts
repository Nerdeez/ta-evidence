/** Next.js session helpers (Better Auth + App Router). */

import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { getAuthBaseUrl } from './config.js';
import { type AuthSession, auth } from './next.auth.js';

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
 * Defaults use `@ta/web-iam` (`BETTER_AUTH_URL`) so satellite apps do not pass paths explicitly.
 * For protected Next.js layouts and server actions.
 */
export async function requireSession(options: RequireSessionOptions = {}): Promise<AuthSession> {
  const base = getAuthBaseUrl();
  const loginPath = options.loginPath ?? `${base}/login`;
  const verifyEmailPath = options.verifyEmailPath ?? `${base}/verify-email`;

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
