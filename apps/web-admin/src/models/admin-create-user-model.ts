import { z } from 'zod';

/** Keep in sync with packages/shared AdminCreatableUserRoles */
export const ADMIN_CREATABLE_USER_ROLES = ['user', 'admin'] as const;

/** Keep in sync with packages/shared AdminCreateUserSchema */
export const AdminCreateUserSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().optional().default(''),
  email: z.string().email(),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  role: z.enum(ADMIN_CREATABLE_USER_ROLES, {
    errorMap: () => ({ message: 'Role must be user or admin' }),
  }),
  avatar: z.string().optional(),
  permissions: z.array(z.string()).optional().default([]),
});

export type AdminCreateUserDto = z.infer<typeof AdminCreateUserSchema>;
