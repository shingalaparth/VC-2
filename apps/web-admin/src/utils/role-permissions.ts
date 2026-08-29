import { jwtDecode } from 'jwt-decode';
import { CookieRepository } from 'src/storages';

/** Keep in sync with packages/shared/src/permissions/role-permissions.ts */
export const ELEVATED_ROLES = ['admin', 'superAdmin'] as const;

export type AppUserRole = (typeof ELEVATED_ROLES)[number] | 'user';

export function getRoleFromAccessToken(): string | undefined {
  const accessToken = CookieRepository().getAccessToken();

  if (!accessToken) {
    return undefined;
  }

  try {
    return jwtDecode<{ userRole?: string }>(accessToken).userRole;
  } catch {
    return undefined;
  }
}

export function isElevatedRole(role: string | undefined | null): boolean {
  if (!role) {
    return false;
  }

  return ELEVATED_ROLES.includes(role as (typeof ELEVATED_ROLES)[number]);
}

export function canManageUsers(role: string | undefined | null): boolean {
  return isElevatedRole(role);
}

export function canDeleteAgentOrUser(role: string | undefined | null): boolean {
  return isElevatedRole(role);
}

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

export function hasUserPermission(
  role: string | undefined | null,
  permissions: string[] | null | undefined,
  requiredPermission: string
): boolean {
  if (!role) {
    return false;
  }

  if (isElevatedRole(role)) {
    return true;
  }

  if (!permissions || !Array.isArray(permissions)) {
    return false;
  }

  return permissions.includes(requiredPermission);
}
