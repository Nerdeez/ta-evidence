'use server';

import { auth, requirePermission } from '@ta/auth/next';
import { revalidatePath } from 'next/cache';
import { headers } from 'next/headers';

import { loadAdminUserById } from '../server';
import { buildRolesPayload, parseStoredRoles, validateRoleChange } from './roles';
import { type SetUserRolesValues, setUserRolesSchema } from './roles.schema';

const SET_ROLES_FALLBACK_ERROR = 'Unable to update roles. Please try again.';

export type SetUserRolesResult = { ok: true } | { ok: false; error: string };

export async function setUserRolesAction(
  userId: string,
  values: SetUserRolesValues,
): Promise<SetUserRolesResult> {
  const session = await requirePermission({ user: ['set-role'] });

  const parsed = setUserRolesSchema.safeParse(values);
  if (!parsed.success) {
    return { ok: false, error: 'Invalid form data.' };
  }

  const target = await loadAdminUserById(userId);
  if (!target) {
    return { ok: false, error: 'User not found.' };
  }

  const currentRoles = parseStoredRoles(target.role);
  const nextRoles = buildRolesPayload(parsed.data);

  const guard = validateRoleChange({
    actorId: session.user.id,
    targetUserId: userId,
    currentRoles,
    nextRoles,
  });
  if (!guard.ok) {
    return guard;
  }

  try {
    await auth.api.setRole({
      headers: await headers(),
      body: {
        userId,
        role: nextRoles,
      },
    });
  } catch (error) {
    console.error('setRole failed:', error);
    return { ok: false, error: SET_ROLES_FALLBACK_ERROR };
  }

  revalidatePath(`/admin/users/${userId}`);
  revalidatePath('/admin/users');
  return { ok: true };
}
