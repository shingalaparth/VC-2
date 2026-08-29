import { z } from 'zod';

export const UserSchema = z.object({
  id: z.string(),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  password: z.string().optional(),
  email: z.string().email(),
  role: z.enum(['user', 'admin', 'superAdmin']),
  isEmailVerified: z.boolean(),
  createdAt: z.number(),
  updatedAt: z.number(),
  avatar: z.string().optional().default(''),
  permissions: z.array(z.string()).optional().default([]),
});

export type UserModel = z.infer<typeof UserSchema>;
