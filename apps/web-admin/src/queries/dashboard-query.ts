import { useQuery } from '@tanstack/react-query';
import type { DashboardOverviewModel } from 'src/models/dashboard-model';
import { DashboardService } from 'src/services/dashboard-service';

const EMPTY_OVERVIEW: DashboardOverviewModel = {
  live: {
    liveCalls: 0,
    outboundNow: 0,
    inboundNow: 0,
    queueWaiting: 0,
    queueActive: 0,
    activeCampaigns: 0,
  },
  today: {
    completed: 0,
    voicemail: 0,
    noAnswer: 0,
    failed: 0,
    recordingsSaved: 0,
    avgDurationSecs: 0,
  },
  system: {
    totalAgents: 0,
    activeAgents: 0,
    totalUsers: 0,
    totalCampaigns: 0,
    totalRecordings: 0,
  },
  activeCampaigns: [],
  agentUsage: [],
  recentCalls: [],
};

const DASHBOARD_REFETCH_INTERVAL_MS = 16_000;

export const useGetDashboardOverviewQuery = () => {
  return useQuery({
    queryKey: ['get-dashboard-overview'],
    queryFn: async () => {
      const response = await DashboardService.getOverview();

      return (response?.data ?? EMPTY_OVERVIEW) as DashboardOverviewModel;
    },
    refetchInterval: DASHBOARD_REFETCH_INTERVAL_MS,
    refetchIntervalInBackground: true,
    refetchOnWindowFocus: true,
    placeholderData: (previousData) => previousData,
  });
};
