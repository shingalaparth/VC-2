import { NotFoundException } from '@nestjs/common';

export class SessionNotFoundException extends NotFoundException {
  public constructor() {
    super('session not found');
  }
}

export class ExpiredSessionException extends NotFoundException {
  public constructor() {
    super('session is expired');
  }
}
