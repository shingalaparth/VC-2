import { z } from 'zod';

export const RecordingSchema = z.object({
  name: z.string(),
  fileName: z.string(),
  callId: z.string(),
  direction: z.string().optional().default(''),
  fromNumber: z.string().optional().default(''),
  toNumber: z.string().optional().default(''),
  custName: z.string().optional().default(''),
  agentName: z.string().optional().default(''),
  size: z.number(),
  contentType: z.string(),
  lastModified: z.string(),
});

export const RecordingListSchema = z.object({
  items: z.array(RecordingSchema),
  total: z.number(),
  page: z.number().optional(),
  limit: z.number().optional(),
});

export type RecordingModel = z.infer<typeof RecordingSchema>;
export type RecordingListModel = z.infer<typeof RecordingListSchema>;
