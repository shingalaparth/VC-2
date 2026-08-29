import { ApiProperty } from '@nestjs/swagger';
import { CreateUserSchema } from '@shared/database/models/user/user.schema';
import { createZodDto } from 'nestjs-zod';

export class CreateUserDto extends createZodDto(CreateUserSchema) {
  @ApiProperty({
    example: 'https://someimage.com/that/iamge',
    name: 'user avatar',
    description: 'a path pointing to an image',
  })
  avatar?: string;
}
