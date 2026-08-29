import { ApiProperty } from '@nestjs/swagger';
import { createZodDto } from 'nestjs-zod';
import { SignInSchema } from '../auth.schema';

export class SignInDto extends createZodDto(SignInSchema) {
  @ApiProperty({ example: '123qwe!@#QWE' })
  public password: string;

  @ApiProperty({ example: 'john@example.com' })
  public username: string;
}
