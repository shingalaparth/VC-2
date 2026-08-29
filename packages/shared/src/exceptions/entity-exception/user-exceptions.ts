import { ForbiddenException, NotFoundException } from '@nestjs/common';

export class UserNotFoundException extends NotFoundException {
  public constructor() {
    super('user not found');
  }
}

export class UserWrongCredentialsException extends NotFoundException {
  public constructor() {
    super('wrong username/password combination');
  }
}

export class NotVerifiedUserException extends ForbiddenException {
  public constructor() {
    super('user is not verified');
  }
}
