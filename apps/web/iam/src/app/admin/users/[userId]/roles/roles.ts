/** Roles admins may grant on the user detail page (base `user` is always included). */
export const ADMIN_USER_OPTIONAL_ROLES = [
  {
    id: 'admin',
    label: 'Admin',
    description: 'Manage IAM users, roles, and sessions.',
  },
  {
    id: 'dataManager',
    label: 'Data manager',
    description: 'Upload and manage Q10 and other evidence data when that app is available.',
  },
] as const;

export type AdminUserOptionalRoleId = (typeof ADMIN_USER_OPTIONAL_ROLES)[number]['id'];

export type AuthRoleId = 'user' | AdminUserOptionalRoleId;

export function parseStoredRoles(role: string | null | undefined): string[] {
  const raw = role?.trim();
  if (!raw) {
    return ['user'];
  }
  const parsed = raw
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);
  return parsed.length > 0 ? parsed : ['user'];
}

export function optionalRoleSelection(role: string | null | undefined): {
  admin: boolean;
  dataManager: boolean;
} {
  const set = new Set(parseStoredRoles(role));
  return {
    admin: set.has('admin'),
    dataManager: set.has('dataManager'),
  };
}

export function buildRolesPayload(selection: {
  admin: boolean;
  dataManager: boolean;
}): AuthRoleId[] {
  const roles: AuthRoleId[] = ['user'];
  if (selection.admin) {
    roles.push('admin');
  }
  if (selection.dataManager) {
    roles.push('dataManager');
  }
  return roles;
}

export function formatRolesDisplay(role: string | null | undefined): string {
  return parseStoredRoles(role).join(', ');
}

export function validateRoleChange(input: {
  actorId: string;
  targetUserId: string;
  currentRoles: string[];
  nextRoles: string[];
}): { ok: true } | { ok: false; error: string } {
  const { actorId, targetUserId, currentRoles, nextRoles } = input;
  const hadAdmin = currentRoles.includes('admin');
  const willHaveAdmin = nextRoles.includes('admin');

  if (actorId === targetUserId && hadAdmin && !willHaveAdmin) {
    return { ok: false, error: 'You cannot remove your own admin role.' };
  }

  return { ok: true };
}
