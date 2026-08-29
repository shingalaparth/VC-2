import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { ApiAccessPermission } from '@shared/decorators';

@Injectable()
export class AccessGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly jwtService: JwtService
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const { allowedRoles, checkPermission } = this.reflector.get<ApiAccessPermission>(
      'api-access-permission',
      context.getHandler()
    ) || { allowedRoles: [], checkPermission: undefined };

    if (!checkPermission) {
      return true;
    }

    if (allowedRoles.includes('internal')) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const authorizationToken = request.headers.authorization;

    if (request.url?.includes('refresh-access-token')) {
      return true;
    }

    if (!authorizationToken) {
      if (allowedRoles.includes('guest')) {
        return true;
      }

      return false;
    }

    const [type, accessToken] = authorizationToken.split(' ');

    if (type !== 'Bearer') {
      return false;
    }

    try {
      const { userId, userRole } = this.jwtService.verify(accessToken, {
        // eslint-disable-next-line turbo/no-undeclared-env-vars
        secret: process.env.JWT_SECRET,
      });

      request.user = {
        userId,
        userRole,
      };

      const isAccessAllowed = checkPermission(userRole);

      return isAccessAllowed;
    } catch (error) {
      console.error('Error while verifying JWT token:', error);

      return false;
    }
  }
}
