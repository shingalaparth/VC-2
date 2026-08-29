import { ApiResponse, UserRole, UserSchemaType } from '@repo/shared';
import { Exclude, Expose } from 'class-transformer';

export class GetUsersResponse extends ApiResponse<UserSchemaType> implements UserSchemaType {
  @Exclude()
  public emailVerificationToken: string;

  public createdAt: number;
  public firstName: string;
  public lastName: string;
  public email: string;

  @Exclude()
  public password: string;

  @Expose()
  get name() {
    return `${this.firstName} ${this.lastName}`.trim() || 'Unknown';
  }

  public role: UserRole;
  public isEmailVerified: boolean;
  public avatar?: string;
  public permissions?: string[];

  static all(users: any[]) {
    return users.map((user) => new GetUsersResponse(user));
  }
}
