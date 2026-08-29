import { ApiProperty } from '@nestjs/swagger';
import { CreateDidSchema } from '@shared/database/models/did/did.schema';
import { DidType } from '@shared/enums';
import { createZodDto } from 'nestjs-zod';

export class CreateDidDto extends createZodDto(CreateDidSchema) {
  @ApiProperty({ example: 'http://localhost:2424' })
  public audioSocket: string;

  @ApiProperty({ example: '12' })
  public didNumber: string;

  @ApiProperty({ example: DidType.INBOUND, enum: DidType })
  public didType: DidType;
}
