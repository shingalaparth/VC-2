import { Exclude, Transform } from 'class-transformer';

export abstract class ApiResponse<T = unknown> {
  public constructor(partial: Partial<T>) {
    Object.assign(this, partial);
  }

  @Exclude()
  public updatedAt: number;

  @Exclude()
  public deletedAt: number;

  @Exclude()
  public vc: number;

  @Exclude()
  public _id: string;

  @Transform(({ value }) => value?.toString())
  public id: string;
}
