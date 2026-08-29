import { BaseSchema } from '@shared/database/models/base.schema';
import { z } from 'zod';

export const SessionSchema = BaseSchema.extend({
  user: z.string(),
  accessToken: z.string(),
  refreshToken: z.string(),
  refreshTokenExpiresAt: z.number(),
  active: z.boolean().default(true),
});

export const CreateSessionSchema = SessionSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  vc: true,
});

export const RefreshSessionSchema = SessionSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  vc: true,
  user: true,
  accessToken: true,
  active: true,
  refreshTokenExpiresAt: true,
});

export type SessionSchemaType = z.infer<typeof SessionSchema>;
export type CreateSessionSchemaType = z.infer<typeof CreateSessionSchema>;
export type RefreshSessionSchemaType = z.infer<typeof RefreshSessionSchema>;
