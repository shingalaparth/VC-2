import { z } from 'zod';

export const AgentSchema = z.object({
  id: z.string(),
  agentName: z.string().trim().min(1, 'name should have length of 1 at least'),
  gender: z.enum(['male', 'female']).optional(),
  agentType: z.string().trim().min(1, 'type cannot be empty'),
  didId: z.string().min(1, 'DID cannot be empty'),
  sttId: z.string().min(1, 'STT cannot be empty'),
  ttsId: z.string().min(1, 'TTS cannot be empty'),
  llmId: z.string().min(1, 'LLM cannot be empty'),
  context: z.string().trim().min(1, 'context cannot be empty'),
  introLine: z.string().trim().min(1, 'intro line cannot be empty'),
  createdAt: z.number(),
  // updatedAt: z.string(),
  status: z.boolean().default(true),
});

export type AgentModel = z.infer<typeof AgentSchema>;
