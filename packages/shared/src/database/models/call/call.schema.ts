import { BaseSchema } from '@shared/database/models/base.schema';
import { z } from 'zod';

export const CallSchema = BaseSchema.extend({
  inboundCaller: z.string().optional(),
  inboundChannel: z.string().optional(),
  callId: z.string(),
  didId: z.string(),
  agentId: z.string(),
});

export const CreateCallSchema = CallSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  vc: true,
});

export type CallSchemaType = z.infer<typeof CallSchema>;
export type CreateCallSchemaType = z.infer<typeof CreateCallSchema>;
