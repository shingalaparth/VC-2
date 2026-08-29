import { z } from 'zod';
import { BaseSchema } from './base-schema';

export const DirectInwardDialingSchema = BaseSchema.extend({
  didNumber: z.string(),
  didType: z.enum(['inbound']),
  audioSocket: z.string(),
  isBound: z.boolean().optional(),
});

export type DirectInwardDialingModel = z.infer<typeof DirectInwardDialingSchema>;
