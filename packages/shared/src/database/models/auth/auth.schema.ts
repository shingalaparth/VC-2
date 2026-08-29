import { UserSchema } from '@shared/database/models/user';
import { z } from 'zod';

export const AuthSchema = UserSchema.extend({
  username: z.string(),
});

export const SignInSchema = AuthSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  vc: true,
  role: true,
  lastName: true,
  isEmailVerified: true,
  emailVerificationToken: true,
  firstName: true,
  avatar: true,
  _id: true,
  email: true,
});

export const SignUpSchema = AuthSchema.omit({
  id: true,
  username: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  vc: true,
  isEmailVerified: true,
  emailVerificationToken: true,
  avatar: true,
  _id: true,
});

export type AuthSchemaType = z.infer<typeof AuthSchema>;
export type SignInSchemaType = z.infer<typeof SignInSchema>;
export type SignUpSchemaType = z.infer<typeof SignUpSchema>;
