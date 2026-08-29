import { DirectInwardDialingSchema } from 'src/models/direct-inward-dialing-model';
import type { z } from 'zod';

export const CreateDirectInwardDialingSchema = DirectInwardDialingSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type CreateDirectInwardDialingDto = z.infer<typeof CreateDirectInwardDialingSchema>;

export const EditDirectInwardDialingSchema = DirectInwardDialingSchema;
export type EditDirectInwardDialingDto = z.infer<typeof EditDirectInwardDialingSchema>;
