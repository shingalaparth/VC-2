import { ApiResponse, UserRole, UserSchemaType } from '@repo/shared';
import { Exclude } from 'class-transformer';

export class UpdateUserResponse extends ApiResponse<UpdateUserResponse> implements UserSchemaType {
  public isUpdated: boolean;

  @Exclude()
  public emailVerificationToken: string;

  public createdAt: number;
  public firstName: string;
  public lastName: string;
  public email: string;

  @Exclude()
  public password: string;

  public role: UserRole;
  public isEmailVerified: boolean;
  public avatar?: string;
  public permissions?: string[];
}
