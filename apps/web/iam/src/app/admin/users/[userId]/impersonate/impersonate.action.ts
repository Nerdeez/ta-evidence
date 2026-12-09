'use server';

import { auth, requirePermission } from '@ta/auth/next';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';

import { loadAdminUserById } from '../server';
import { canImpersonateUser } from './impersonate';

const IMPERSONATE_FALLBACK_ERROR = 'Unable to impersonate this user. Please try again.';

export type ImpersonateUserResult = { ok: false; error: string };

export async function impersonateUserAction(
  userId: string,
): Promise<ImpersonateUserResult | undefined> {
  const session = await requirePermission({ user: ['impersonate'] });

  const target = await loadAdminUserById(userId);
  if (!target) {
    return { ok: false, error: 'User not found.' };
  }

  if (!canImpersonateUser(session.user.id, target)) {
    return { ok: false, error: 'This user cannot be impersonated.' };
  }

  try {
    await auth.api.impersonateUser({
      headers: await headers(),
      body: { userId },
    });
  } catch (error) {
    console.error('impersonateUser failed:', error);
    return { ok: false, error: IMPERSONATE_FALLBACK_ERROR };
  }

  redirect('/dashboard');
}
