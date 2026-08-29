import { z } from 'zod';

export const FunctionSchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  description: z.string(),
  mapping: z.boolean(),
  parameter: z.union([z.string(), z.object({})]),
  apiConfig: z.union([z.string(), z.object({})]).optional(),
  type: z.enum(['API']),
  createdAt: z.number(),
  updatedAt: z.string().optional(),
});

export type FunctionModel = z.infer<typeof FunctionSchema>;
