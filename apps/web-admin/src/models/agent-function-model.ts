import { z } from 'zod';

export const AgentFunctionSchema = z.object({
  agentId: z.string(),
  funcId: z.string(),
  createdAt: z.string(),
  updatedAt: z.string().optional(),
});

export type AgentFunctionModel = z.infer<typeof AgentFunctionSchema>;
