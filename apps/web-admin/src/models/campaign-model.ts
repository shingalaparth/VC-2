import { z } from 'zod';

export const CampaignContactRowSchema = z.object({
  mobile: z.string().min(1),
  custName: z.string().optional(),
  agentName: z.string().optional(),
  // Not sent from campaign CSV — backend copies the selected agent's introLine on save.
  intro: z.string().optional(),
});

export const DailyWindowSchema = z.object({
  startTime: z.string(), // local "HH:mm"
  endTime: z.string(), // local "HH:mm"
});

export const CampaignScheduleSchema = z.object({
  timezone: z.string().min(1),
  startDate: z.string(), // local "YYYY-MM-DD"
  endDate: z.string(), // local "YYYY-MM-DD"
  dailyWindows: z.array(DailyWindowSchema).min(1), // same windows repeat every day
});

export type DailyWindowModel = z.infer<typeof DailyWindowSchema>;
export type CampaignScheduleModel = z.infer<typeof CampaignScheduleSchema>;

export const CreateCampaignSchema = z.object({
  name: z.string().min(1),
  agentId: z.string().min(1),
  rows: z.array(CampaignContactRowSchema).min(1),
  schedule: CampaignScheduleSchema.optional(),
  // Optional per-campaign cap on simultaneous live calls; omitted → backend global default.
  maxConcurrentCalls: z.number().int().positive().max(100).optional(),
});

export type CampaignContactRowModel = z.infer<typeof CampaignContactRowSchema>;
export type CreateCampaignModel = z.infer<typeof CreateCampaignSchema>;

// The list row carries no per-call counts — those are shown only on the detail read below.
export const CampaignSchema = z.object({
  id: z.string(),
  name: z.string(),
  agentId: z.string(),
  status: z.string(),
  maxConcurrentCalls: z.number().optional(),
  createdAt: z.number(),
  startedAt: z.number().optional(),
  endedAt: z.number().optional(),
  scheduleTimezone: z.string().optional(),
  scheduleStartDate: z.string().optional(),
  scheduleEndDate: z.string().optional(),
  dailyWindows: z.array(DailyWindowSchema).optional(),
});

export const CampaignListSchema = z.object({
  items: z.array(CampaignSchema),
  total: z.number(),
  page: z.number().optional(),
  limit: z.number().optional(),
});

// Single-campaign read adds the overall total plus the full per-status contact tally
// (PENDING/DIALING/.../FAILED -> count) that the detail page's progress UI renders.
export const CampaignDetailSchema = CampaignSchema.extend({
  totalCalls: z.number(),
  statusBreakdown: z.record(z.string(), z.number()).optional(),
});

export const CampaignContactSchema = z.object({
  id: z.string(),
  mobile: z.string(),
  custName: z.string().optional(),
  // API sends an UPPERCASE CampaignContactStatus; kept as a plain string and normalized at display.
  status: z.string(),
  attempts: z.number(),
  dialedAt: z.number().optional(),
  endedAt: z.number().optional(),
  durationSecs: z.number().optional(),
  lastError: z.string().optional(),
  callId: z.string().optional(),
  createdAt: z.number(),
});

export const CampaignContactListSchema = z.object({
  items: z.array(CampaignContactSchema),
  total: z.number(),
  page: z.number().optional(),
  limit: z.number().optional(),
});

export type CampaignModel = z.infer<typeof CampaignSchema>;
export type CampaignListModel = z.infer<typeof CampaignListSchema>;
export type CampaignDetailModel = z.infer<typeof CampaignDetailSchema>;
export type CampaignContactModel = z.infer<typeof CampaignContactSchema>;
export type CampaignContactListModel = z.infer<typeof CampaignContactListSchema>;
