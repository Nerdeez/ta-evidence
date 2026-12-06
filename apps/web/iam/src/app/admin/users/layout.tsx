import { type AuthPermissions, requirePermission } from '@ta/auth/next';
import type { ReactNode } from 'react';

/** Required for the users table and each `/admin/users/[userId]` detail page. */
const usersListPermission = { user: ['list'] } satisfies AuthPermissions;

export default async function AdminUsersLayout({ children }: { children: ReactNode }) {
  await requirePermission(usersListPermission);
  return children;
}
