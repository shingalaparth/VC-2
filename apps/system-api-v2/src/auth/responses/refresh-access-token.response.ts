import { ApiResponse, SessionSchemaType } from '@repo/shared';
import { Exclude, Transform } from 'class-transformer';

export class RefreshAccessTokenResponse
  extends ApiResponse<SessionSchemaType>
  implements Partial<SessionSchemaType>
{
  @Exclude()
  public id: string;

  @Transform(({ value }) => value?.toString())
  public user: string;

  public accessToken: string;

  public refreshToken: string;

  public refreshTokenExpiresAt: number;

  @Exclude()
  public createdAt: number;
}
