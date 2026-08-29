import { z } from 'zod';

export const DashboardLiveStatsSchema = z.object({
  liveCalls: z.number(),
  outboundNow: z.number(),
  inboundNow: z.number(),
  queueWaiting: z.number(),
  queueActive: z.number(),
  activeCampaigns: z.number(),
});

export const DashboardTodayStatsSchema = z.object({
  completed: z.number(),
  voicemail: z.number(),
  noAnswer: z.number(),
  failed: z.number(),
  recordingsSaved: z.number(),
  avgDurationSecs: z.number(),
});

export const DashboardSystemTotalsSchema = z.object({
  totalAgents: z.number(),
  activeAgents: z.number(),
  totalUsers: z.number(),
  totalCampaigns: z.number(),
  totalRecordings: z.number(),
});

export const DashboardActiveCampaignSchema = z.object({
  id: z.string(),
  name: z.string(),
  agentId: z.string(),
  agentName: z.string(),
  status: z.string(),
  liveCalls: z.number(),
  startedAt: z.number().optional(),
});

export const DashboardAgentUsageSchema = z.object({
  agentId: z.string(),
  agentName: z.string(),
  callsToday: z.number(),
  outboundToday: z.number(),
  inboundToday: z.number(),
  lastActiveAt: z.number().optional(),
});

export const DashboardRecentCallSchema = z.object({
  callId: z.string(),
  direction: z.string(),
  agentName: z.string(),
  customer: z.string(),
  status: z.string(),
  startedAt: z.number().optional(),
});

export const DashboardOverviewSchema = z.object({
  live: DashboardLiveStatsSchema,
  today: DashboardTodayStatsSchema,
  system: DashboardSystemTotalsSchema,
  activeCampaigns: z.array(DashboardActiveCampaignSchema),
  agentUsage: z.array(DashboardAgentUsageSchema),
  recentCalls: z.array(DashboardRecentCallSchema),
});

export type DashboardOverviewModel = z.infer<typeof DashboardOverviewSchema>;
