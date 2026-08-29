import { AgentSchema } from 'src/models/agent-model';
import type { z } from 'zod';

export const CreateAgentSchema = AgentSchema.omit({
  id: true,
  createdAt: true,
  // updatedAt: true,
  status: true,
});
export type CreateAgentDto = z.infer<typeof CreateAgentSchema>;

export const EditAgentSchema = AgentSchema;
export type EditAgentDto = z.infer<typeof EditAgentSchema>;
