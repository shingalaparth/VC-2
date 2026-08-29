import { ApiResponse, SessionSchemaType } from '@repo/shared';
import { Exclude, Expose, Transform } from 'class-transformer';

export class SignInWithEmailResponse
  extends ApiResponse<SessionSchemaType>
  implements SessionSchemaType
{
  @Exclude()
  public active: boolean;

  @Exclude()
  public id: string;

  @Transform(({ value }) => value?.toString())
  public user: string;

  @Expose()
  get userId() {
    return this.user?.toString();
  }

  public accessToken: string;

  public refreshToken: string;

  public refreshTokenExpiresAt: number;

  @Exclude()
  public createdAt: number;
}
