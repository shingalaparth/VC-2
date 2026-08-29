import { Injectable } from '@nestjs/common';
import {
  AgentService,
  CampaignContactService,
  CampaignContactStatus,
  CampaignService as CampaignStore,
  UserService,
} from '@repo/shared';
import { CampaignService } from 'src/campaign/campaign.service';
import { RecordingService } from 'src/recording/recording.service';
import type {
  DashboardAgentUsage,
  DashboardOverviewResponse,
  DashboardRecentCall,
} from './dashboard.types';

const startOfUtcDayMs = (): number => {
  const now = new Date();

  return Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
};

const utcDayBounds = (): { dateFrom: string; dateTo: string } => {
  const now = new Date();
  const yyyy = now.getUTCFullYear();
  const mm = String(now.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(now.getUTCDate()).padStart(2, '0');
  const day = `${yyyy}-${mm}-${dd}`;

  return { dateFrom: day, dateTo: day };
};

const normalizeDirection = (direction?: string): 'inbound' | 'outbound' | 'unknown' => {
  const value = (direction || '').toLowerCase();

  if (value.includes('in')) {
    return 'inbound';
  }

  if (value.includes('out')) {
    return 'outbound';
  }

  return 'unknown';
};

const contactStatusLabel = (status?: CampaignContactStatus | string): string => {
  if (!status) {
    return 'completed';
  }

  return String(status).replace(/_/g, ' ').toLowerCase();
};

@Injectable()
export class DashboardService {
  public constructor(
    private readonly campaignService: CampaignService,
    private readonly campaignStore: CampaignStore,
    private readonly contactService: CampaignContactService,
    private readonly agentService: AgentService,
    private readonly userService: UserService,
    private readonly recordingService: RecordingService
  ) {}

  public async getOverview(): Promise<DashboardOverviewResponse> {
    const sinceMs = startOfUtcDayMs();
    const { dateFrom, dateTo } = utcDayBounds();

    const [
      dialerStats,
      agents,
      users,
      activeCampaignEntities,
      totalCampaigns,
      todayTerminalCounts,
      avgDurationSecs,
      recordingsToday,
      recordingsTotal,
      recentRecordings,
    ] = await Promise.all([
      this.campaignService.getStats(),
      this.agentService.findAll({}),
      this.userService.findAll({}),
      this.campaignStore.findActive(),
      this.campaignStore.findAllAndCount({}).then(([, count]) => count),
      this.contactService.terminalStatusCountsSince(sinceMs),
      this.contactService.averageDurationSince(sinceMs),
      this.recordingService.listRecordings({
        page: 1,
        limit: 50,
        dateFrom,
        dateTo,
        sortBy: 'lastModified',
        sortOrder: 'desc',
      }),
      this.recordingService.listRecordings({ page: 1, limit: 1 }),
      this.recordingService.listRecordings({
        page: 1,
        limit: 10,
        sortBy: 'lastModified',
        sortOrder: 'desc',
      }),
    ]);

    const agentNameById = new Map(agents.map((agent) => [agent.id, agent.agentName]));

    const activeCampaignDetails = await Promise.all(
      activeCampaignEntities.map(async (campaign) => {
        const counts = await this.contactService.statusCounts(campaign.id);
        const liveCalls =
          (counts[CampaignContactStatus.DIALING] ?? 0) +
          (counts[CampaignContactStatus.ANSWERED] ?? 0);

        return {
          id: campaign.id,
          name: campaign.name,
          agentId: campaign.agentId,
          agentName: agentNameById.get(campaign.agentId) ?? '—',
          status: campaign.status.toLowerCase(),
          liveCalls,
          startedAt: campaign.startedAt,
        };
      })
    );

    activeCampaignDetails.sort((a, b) => b.liveCalls - a.liveCalls);

    const queue = dialerStats.queue ?? {};
    const globalInFlight = dialerStats.globalInFlight ?? 0;

    const agentUsageMap = new Map<string, DashboardAgentUsage>();

    for (const recording of recordingsToday.items) {
      const agentName = recording.agentName || '—';
      const agent = agents.find((item) => item.agentName === agentName);
      const agentId = agent?.id ?? agentName;
      const direction = normalizeDirection(recording.direction);
      const lastModifiedMs = Date.parse(recording.lastModified || '');

      const current = agentUsageMap.get(agentId) ?? {
        agentId,
        agentName,
        callsToday: 0,
        outboundToday: 0,
        inboundToday: 0,
        lastActiveAt: undefined,
      };

      current.callsToday += 1;

      if (direction === 'inbound') {
        current.inboundToday += 1;
      } else if (direction === 'outbound') {
        current.outboundToday += 1;
      }

      if (!Number.isNaN(lastModifiedMs)) {
        current.lastActiveAt = Math.max(current.lastActiveAt ?? 0, lastModifiedMs);
      }

      agentUsageMap.set(agentId, current);
    }

    const agentUsage = Array.from(agentUsageMap.values()).sort(
      (a, b) => b.callsToday - a.callsToday
    );

    const recentCallIds = recentRecordings.items.map((item) => item.callId).filter(Boolean);
    const contactStatusByCallId = await this.contactService.findStatusByCallIds(recentCallIds);

    const recentCalls: DashboardRecentCall[] = recentRecordings.items.map((recording) => {
      const startedAt = Date.parse(recording.lastModified || '');
      const contactStatus = contactStatusByCallId[recording.callId];

      return {
        callId: recording.callId,
        direction: normalizeDirection(recording.direction),
        agentName: recording.agentName || '—',
        customer: recording.custName || recording.toNumber || '—',
        status: contactStatus ? contactStatusLabel(contactStatus) : 'completed',
        startedAt: Number.isNaN(startedAt) ? undefined : startedAt,
      };
    });

    return {
      live: {
        liveCalls: globalInFlight,
        outboundNow: globalInFlight,
        inboundNow: 0,
        queueWaiting: Number(queue.waiting ?? 0),
        queueActive: Number(queue.active ?? 0),
        activeCampaigns: activeCampaignDetails.length,
      },
      today: {
        completed: todayTerminalCounts[CampaignContactStatus.COMPLETED] ?? 0,
        voicemail: todayTerminalCounts[CampaignContactStatus.VOICEMAIL] ?? 0,
        noAnswer: todayTerminalCounts[CampaignContactStatus.NO_ANSWER] ?? 0,
        failed: todayTerminalCounts[CampaignContactStatus.FAILED] ?? 0,
        recordingsSaved: recordingsToday.total,
        avgDurationSecs,
      },
      system: {
        totalAgents: agents.length,
        activeAgents: agents.filter((agent) => agent.status).length,
        totalUsers: users.length,
        totalCampaigns,
        totalRecordings: recordingsTotal.total,
      },
      activeCampaigns: activeCampaignDetails,
      agentUsage,
      recentCalls,
    };
  }
}
