import type { UserRole } from '@shared/enums/user-role.enum';
import { isElevatedRole } from './role-permissions';

export enum UserPermission {
  AGENTS = 'agents',
  CAMPAIGN = 'campaign',
  RECORDINGS = 'recordings',
  USERS = 'users',
}

export const ALL_USER_PERMISSIONS: readonly UserPermission[] = Object.values(UserPermission);

export const DEFAULT_USER_PERMISSIONS: readonly UserPermission[] = [
  UserPermission.AGENTS,
  UserPermission.CAMPAIGN,
  UserPermission.RECORDINGS,
];

export const USER_PERMISSION_LABELS: Record<UserPermission, string> = {
  [UserPermission.AGENTS]: 'Agents',
  [UserPermission.CAMPAIGN]: 'Campaign',
  [UserPermission.RECORDINGS]: 'Recordings',
  [UserPermission.USERS]: 'Users',
};

/**
 * Checks if a user has access to a specific feature.
 * Admin and superAdmin have full access across all modules.
 * Standard users have access only to explicitly granted permissions.
 */
export function hasUserPermission(
  userRole: UserRole | string | null | undefined,
  permissions: string[] | null | undefined,
  requiredPermission: UserPermission | string
): boolean {
  if (!userRole) {
    return false;
  }

  if (isElevatedRole(userRole as UserRole)) {
    return true;
  }

  if (!permissions || !Array.isArray(permissions)) {
    return false;
  }

  return permissions.includes(requiredPermission as UserPermission);
}
