import { IsString } from 'class-validator';

export class GetByNumberParamsDto {
  @IsString()
  public didNumber: string;
}
