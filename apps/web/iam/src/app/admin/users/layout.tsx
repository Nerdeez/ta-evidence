import { type AuthPermissions, requirePermission } from '@ta/auth/next';
import type { ReactNode } from 'react';

const usersListPermission = { user: ['list'] } satisfies AuthPermissions;

export default async function AdminUsersLayout({ children }: { children: ReactNode }) {
  await requirePermission(usersListPermission);
  return children;
}
