import { useGetCurrentUserQuery } from 'src/queries/user-query';
import {
  canDeleteAgentOrUser,
  canManageUsers,
  getRoleFromAccessToken,
  hasUserPermission,
  isElevatedRole,
} from 'src/utils/role-permissions';

export function useRolePermissions() {
  const { data: userData, isLoading } = useGetCurrentUserQuery();
  const role = userData?.role || getRoleFromAccessToken();
  const permissions = userData?.permissions ?? [];
  const isElevated = isElevatedRole(role);

  const checkPermission = (permissionKey: string): boolean => {
    return hasUserPermission(role, permissions, permissionKey);
  };

  return {
    role,
    permissions,
    isElevated,
    isLoading,
    canManageUsers: canManageUsers(role),
    canDeleteAgentOrUser: canDeleteAgentOrUser(role),
    hasPermission: checkPermission,
  };
}
