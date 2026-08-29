import { ApiResponse, UserSchemaType } from '@repo/shared';
import { Exclude, Transform } from 'class-transformer';

export class SignUpWithEmailResponse extends ApiResponse<UserSchemaType> {
  @Exclude()
  public active: boolean;

  @Exclude()
  public id: string;

  @Transform(({ value }) => value?.toString())
  public user: string;

  @Exclude()
  public createdAt: number;
}
