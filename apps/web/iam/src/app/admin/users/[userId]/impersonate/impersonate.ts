import { optionalRoleSelection } from '../roles/roles';

export function canImpersonateUser(
  actorId: string,
  target: { id: string; role: string | null },
): boolean {
  if (actorId === target.id) {
    return false;
  }
  return !optionalRoleSelection(target.role).admin;
}
