import { ApiProperty } from '@nestjs/swagger';
import {
  AdminCreatableUserRoles,
  AdminCreateUserSchema,
} from '@shared/database/models/user/user.schema';
import { UserRole } from '@shared/enums';
import { createZodDto } from 'nestjs-zod';

export class AdminCreateUserDto extends createZodDto(AdminCreateUserSchema) {
  @ApiProperty({ example: 'John' })
  public firstName: string;

  @ApiProperty({ example: 'Noble' })
  public lastName: string;

  @ApiProperty({ example: 'john@example.com' })
  public email: string;

  @ApiProperty({ example: '123qwe!@#QWE' })
  public password: string;

  @ApiProperty({ enum: AdminCreatableUserRoles, example: UserRole.USER })
  public role: (typeof AdminCreatableUserRoles)[number];

  @ApiProperty({ required: false })
  public avatar?: string;

  @ApiProperty({ required: false, type: [String], example: ['agents', 'campaign'] })
  public permissions?: string[];
}
