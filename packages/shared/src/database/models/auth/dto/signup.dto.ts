import { ApiProperty } from '@nestjs/swagger';
import { UserRole } from '@shared/enums';
import { createZodDto } from 'nestjs-zod';
import { SignUpSchema } from '../auth.schema';

export class SignUpDto extends createZodDto(SignUpSchema) {
  @ApiProperty({ example: 'john@example.com' })
  public email: string;

  @ApiProperty({ example: '123qwe!@#QWE' })
  public password: string;

  @ApiProperty({ example: 'John' })
  public firstName: string;

  @ApiProperty({ example: 'Noble' })
  public lastName: string;

  @ApiProperty({ enum: UserRole, example: UserRole.ADMIN })
  public role: UserRole;
}
