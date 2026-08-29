import { z } from 'zod';

export const BaseSchema = z.object({
  id: z.string(),
  createdAt: z.string().or(z.number()),
  updatedAt: z.string().or(z.number()),
});
