export type DashboardLiveStats = {
  liveCalls: number;
  outboundNow: number;
  inboundNow: number;
  queueWaiting: number;
  queueActive: number;
  activeCampaigns: number;
};

export type DashboardTodayStats = {
  completed: number;
  voicemail: number;
  noAnswer: number;
  failed: number;
  recordingsSaved: number;
  avgDurationSecs: number;
};

export type DashboardSystemTotals = {
  totalAgents: number;
  activeAgents: number;
  totalUsers: number;
  totalCampaigns: number;
  totalRecordings: number;
};

export type DashboardActiveCampaign = {
  id: string;
  name: string;
  agentId: string;
  agentName: string;
  status: string;
  liveCalls: number;
  startedAt?: number;
};

export type DashboardAgentUsage = {
  agentId: string;
  agentName: string;
  callsToday: number;
  outboundToday: number;
  inboundToday: number;
  lastActiveAt?: number;
};

export type DashboardRecentCall = {
  callId: string;
  direction: string;
  agentName: string;
  customer: string;
  status: string;
  startedAt?: number;
};

export type DashboardOverviewResponse = {
  live: DashboardLiveStats;
  today: DashboardTodayStats;
  system: DashboardSystemTotals;
  activeCampaigns: DashboardActiveCampaign[];
  agentUsage: DashboardAgentUsage[];
  recentCalls: DashboardRecentCall[];
};
