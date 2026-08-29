import { ApiResponse } from '@repo/shared';
import { Exclude } from 'class-transformer';

export class LogoutResponse extends ApiResponse<{ sessionStatus: boolean }> {
  @Exclude()
  public id: string;

  public sessionStatus: boolean;
}
