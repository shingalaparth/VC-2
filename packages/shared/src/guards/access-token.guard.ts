import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ApiAccessPermission } from '@shared/decorators';

@Injectable()
export class AccessTokenGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const { allowedRoles, checkPermission } = this.reflector.get<ApiAccessPermission>(
      'api-access-permission',
      context.getHandler()
    ) || { allowedRoles: [], checkPermission: undefined };

    if (!checkPermission) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const authorizationToken = request.headers.authorization;

    if (!authorizationToken) {
      if (allowedRoles.includes('guest')) {
        return true;
      }

      return false;
    }

    if (!allowedRoles.includes('internal')) {
      return false;
    }

    try {
      // MY_NEW_BRAND: Internal authentication now fails closed and uses one runtime secret; set INTERNAL_ACCESS_TOKEN.
      const expectedToken = process.env.INTERNAL_ACCESS_TOKEN?.trim();
      return Boolean(expectedToken) && expectedToken === authorizationToken;
    } catch (error) {
      console.error('Error while verifying JWT token:', error);

      return false;
    }
  }
}
