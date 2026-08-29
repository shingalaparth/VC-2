import { IsOptional, IsString } from 'class-validator';

export class GetByNumberQueryDto {
  @IsString()
  public inboundcaller: string;

  @IsString()
  public inboundchannel: string;

  @IsString()
  public inbounddid: string;

  @IsOptional()
  @IsString()
  public room_name?: string;
}
