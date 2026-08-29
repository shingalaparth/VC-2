import { BaseSchema } from '@shared/database/models/base.schema';
import { Gender } from '@shared/enums';
import { z } from 'zod';

export const AgentSchema = BaseSchema.extend({
  agentName: z.string().min(1, 'name should have length of 1 at least'),
  gender: z.nativeEnum(Gender),
  agentType: z.string().min(1, 'type cannot be empty'),
  didId: z.string().min(1, 'DID cannot be empty'),
  sttId: z.string().min(1, 'STT cannot be empty'),
  ttsId: z.string().min(1, 'TTS cannot be empty'),
  llmId: z.string().min(1, 'LLM cannot be empty'),
  context: z.string().min(1, 'context cannot be empty'),
  introLine: z.string().trim().min(1, 'intro line cannot be empty'),
  status: z.boolean().default(true),
});

export const CreateAgentSchema = AgentSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  vc: true,
});

export const UpdateAgentSchema = AgentSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  vc: true,
});

export type AgentSchemaType = z.infer<typeof AgentSchema>;
export type CreateAgentSchemaType = z.infer<typeof CreateAgentSchema>;
export type UpdateAgentSchemaType = z.infer<typeof UpdateAgentSchema>;
