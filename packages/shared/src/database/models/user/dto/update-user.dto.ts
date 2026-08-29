import { ApiProperty } from '@nestjs/swagger';
import { UpdateUserSchema } from '@shared/database/models/user/user.schema';
import { createZodDto } from 'nestjs-zod';

export class UpdateUserDto extends createZodDto(UpdateUserSchema) {
  @ApiProperty({ example: 'https://www.vecteezy.com/png/11459666-people-avatar-icon' })
  public avatar?: string;

  @ApiProperty({ example: 'John' })
  public firstName: string;

  @ApiProperty({ example: 'Noble' })
  public lastName: string;

  @ApiProperty({ required: false, type: [String], example: ['agents', 'campaign'] })
  public permissions?: string[];
}
