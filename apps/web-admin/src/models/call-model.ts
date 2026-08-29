import { z } from 'zod';

export const CallSchema = z.object({
  fromNumber: z.string(),
  toNumber: z.string(),
  custName: z.string().optional(),
  agentName: z.string().optional(),
  intro: z.string().optional(),
  name: z.string().optional(),
});

export type CallModel = z.infer<typeof CallSchema>;
