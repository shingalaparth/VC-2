import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

/** Outcome reported by pipecat for an outbound call. */
export const UpdateCallStatusSchema = z.object({
  status: z.enum(['answered', 'completed', 'voicemail', 'no_answer', 'failed']),
  reason: z.string().optional(),
  durationSecs: z.number().optional(),
});

export type UpdateCallStatusRequest = z.infer<typeof UpdateCallStatusSchema>;

export class UpdateCallStatusDto extends createZodDto(UpdateCallStatusSchema) {}
