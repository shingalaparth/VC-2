import { BaseSchema } from '@shared/database/models/base.schema';
import { UserRole } from '@shared/enums/user-role.enum';
import { z } from 'zod';

export const UserSchema = BaseSchema.extend({
  firstName: z.string(),
  lastName: z.string(),
  email: z.string().email(),
  emailVerificationToken: z.string(),
  password: z.string(),
  role: z.nativeEnum(UserRole),
  isEmailVerified: z.boolean().optional().default(false),
  avatar: z.string().optional(),
  permissions: z.array(z.string()).optional(),
});

export const CreateUserSchema = UserSchema.omit({
  id: true,
  isEmailVerified: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  vc: true,
});

/** Roles that may be assigned when an admin creates a user account. */
export const AdminCreatableUserRoles = [UserRole.USER, UserRole.ADMIN] as const;

/** Payload for admin/superAdmin user creation (verified account, no token required). */
export const AdminCreateUserSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().optional().default(''),
  email: z.string().email(),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  role: z.enum(AdminCreatableUserRoles, {
    errorMap: () => ({ message: 'Role must be user or admin' }),
  }),
  avatar: z.string().optional(),
  permissions: z.array(z.string()).optional(),
});

export const UpdateUserSchema = UserSchema.omit({
  id: true,
  isEmailVerified: true,
  emailVerificationToken: true,
  email: true,
  password: true,
  role: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  vc: true,
});

export type UserSchemaType = z.infer<typeof UserSchema>;
export type CreateUserSchemaType = z.infer<typeof CreateUserSchema>;
export type AdminCreateUserSchemaType = z.infer<typeof AdminCreateUserSchema>;
export type UpdateUserSchemaType = z.infer<typeof UpdateUserSchema>;
