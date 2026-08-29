import { AgentFunctionSchema } from 'src/models/agent-function-model';
import type { z } from 'zod';

export const CreateAgentFunctionSchema = AgentFunctionSchema.omit({
  createdAt: true,
  updatedAt: true,
});
export type CreateAgentFunctionDto = z.infer<typeof CreateAgentFunctionSchema>;

export const EditAgentFunctionSchema = AgentFunctionSchema;
export type EditAgentFunctionDto = z.infer<typeof EditAgentFunctionSchema>;
