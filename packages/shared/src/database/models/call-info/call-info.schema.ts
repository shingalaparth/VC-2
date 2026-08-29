import { BaseSchema } from '@shared/database/models/base.schema';
import { z } from 'zod';

export const CallInfoSchema = BaseSchema.extend({
  callId: z.string(),
  data: z.any(),
});

export const CreateCallInfoSchema = CallInfoSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  vc: true,
});

export type CallInfoSchemaType = z.infer<typeof CallInfoSchema>;
export type CreateCallInfoSchemaType = z.infer<typeof CreateCallInfoSchema>;
