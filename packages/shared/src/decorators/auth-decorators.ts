import type { ExecutionContext } from '@nestjs/common';
import { createParamDecorator } from '@nestjs/common';

export const UserAccessToken = createParamDecorator((data: unknown, context: ExecutionContext) => {
  const request = context.switchToHttp().getRequest();
  const authorizationToken = request.headers.authorization;

  if (!authorizationToken) {
    return null;
  }

  const token = authorizationToken.split(' ');

  return token?.length === 1 ? token[1] : null;
});
