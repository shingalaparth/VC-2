import { BaseSchema } from '@shared/database/models/base.schema';
import { z } from 'zod';

export const AgentFuncSchema = BaseSchema.extend({
  agentId: z.string(),
  funcId: z.string(),
});

export const CreateAgentFuncSchema = AgentFuncSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  vc: true,
});

export const UpdateAgentFuncSchema = AgentFuncSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  vc: true,
});

export type AgentFuncSchemaType = z.infer<typeof AgentFuncSchema>;
export type CreateAgentFuncSchemaType = z.infer<typeof CreateAgentFuncSchema>;
export type UpdateAgentFuncSchemaType = z.infer<typeof UpdateAgentFuncSchema>;
