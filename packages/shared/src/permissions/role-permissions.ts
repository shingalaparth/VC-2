import { UserRole } from '@shared/enums/user-role.enum';

/** Roles with full administrative privileges (admin + superAdmin). */
export const ELEVATED_ROLES: readonly UserRole[] = [UserRole.ADMIN, UserRole.SUPER_ADMIN];

export function isElevatedRole(role: UserRole | undefined | null): boolean {
  if (!role) {
    return false;
  }

  return ELEVATED_ROLES.includes(role);
}

/** Admin and superAdmin can create, update, and delete user accounts. */
export function canManageUsers(role: UserRole | undefined | null): boolean {
  return isElevatedRole(role);
}

/** Normal users cannot delete agents or user accounts. */
export function canDeleteAgentOrUser(role: UserRole | undefined | null): boolean {
  return isElevatedRole(role);
}
