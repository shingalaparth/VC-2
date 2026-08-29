import { SetMetadata } from '@nestjs/common';
import type { UserRole } from '@shared/enums/user-role.enum';
import { isElevatedRole } from '@shared/permissions/role-permissions';

type UserTypes =
  | 'guest'
  | 'authenticated'
  | 'elevated'
  | 'user'
  | 'admin'
  | 'superAdmin'
  | 'internal';

export type ApiAccessPermission = {
  allowedRoles: UserTypes[];
  checkPermission: (userRole: UserRole) => boolean;
};

export const Permission = (allowedRoles?: UserTypes[]) =>
  SetMetadata('api-access-permission', {
    allowedRoles,
    checkPermission: (userRole: UserRole) => {
      if (!allowedRoles || !allowedRoles?.length) {
        return true;
      }

      if (allowedRoles.includes('guest')) {
        return userRole ? false : true;
      }

      if (allowedRoles.includes('authenticated')) {
        return userRole ? true : false;
      }

      if (allowedRoles.includes('elevated')) {
        return isElevatedRole(userRole);
      }

      return allowedRoles.includes(userRole);
    },
  });
