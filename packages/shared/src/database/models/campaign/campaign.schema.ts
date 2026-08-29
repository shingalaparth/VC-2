import { BaseSchema } from '@shared/database/models/base.schema';
import { CampaignStatus } from '@shared/enums/campaign-status.enum';
import { z } from 'zod';

export const CampaignSchema = BaseSchema.extend({
  name: z.string().min(1, 'name cannot be empty'),
  agentId: z.string().min(1, 'agent cannot be empty'),
  status: z.nativeEnum(CampaignStatus).default(CampaignStatus.QUEUED),
  totalCalls: z.number().default(0),
  // Cap on how many calls this campaign runs at once. Absent → use the global default
  // (config.campaign.maxInFlightPerCampaign). Result counts (completed/failed/no-answer) are NOT
  // stored here — they're counted from campaign-contacts on the fly.
  maxConcurrentCalls: z.number().int().positive().optional(),
  startedAt: z.number().optional(),
  endedAt: z.number().optional(),
  // Optional dial schedule (all set together or all left out). See CampaignEntity for what it means.
  scheduleTimezone: z.string().optional(),
  scheduleStartDate: z.string().optional(),
  scheduleEndDate: z.string().optional(),
  dailyWindows: z.array(z.object({ startTime: z.string(), endTime: z.string() })).optional(),
});

export const CreateCampaignSchema = CampaignSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  vc: true,
});

export const UpdateCampaignSchema = CampaignSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  vc: true,
});

export type CampaignSchemaType = z.infer<typeof CampaignSchema>;
export type CreateCampaignSchemaType = z.infer<typeof CreateCampaignSchema>;
export type UpdateCampaignSchemaType = z.infer<typeof UpdateCampaignSchema>;
