import { ApiResponse, CampaignContactStatus, CampaignEntity, CampaignStatus } from '@repo/shared';
import { Exclude } from 'class-transformer';

/**
 * Single-campaign read model (detail page). The completed/failed/no-answer counts aren't stored on
 * the campaign — they're counted from campaign-contacts on the fly and filled in via {@link from}.
 */
export class GetCampaignResponse extends ApiResponse<GetCampaignResponse> {
  public createdAt: number;
  public name: string;
  public agentId: string;
  public status: CampaignStatus;
  public totalCalls: number;
  public completedCalls: number;
  public voicemailCalls: number;
  public failedCalls: number;
  public noAnswerCalls: number;
  public statusBreakdown: Record<string, number>;
  public maxConcurrentCalls?: number;
  public startedAt?: number;
  public endedAt?: number;
  public scheduleTimezone?: string;
  public scheduleStartDate?: string;
  public scheduleEndDate?: string;
  public dailyWindows?: { startTime: string; endTime: string }[];

  /** Build a response from a campaign plus its per-status contact counts (missing status → 0). */
  static from(campaign: CampaignEntity, counts: Record<string, number>): GetCampaignResponse {
    return new GetCampaignResponse({
      ...campaign,
      completedCalls: counts[CampaignContactStatus.COMPLETED] ?? 0,
      voicemailCalls: counts[CampaignContactStatus.VOICEMAIL] ?? 0,
      failedCalls: counts[CampaignContactStatus.FAILED] ?? 0,
      noAnswerCalls: counts[CampaignContactStatus.NO_ANSWER] ?? 0,
      statusBreakdown: counts,
    } as Partial<GetCampaignResponse>);
  }
}

/**
 * Campaign list-row model. The list intentionally omits per-call counts — those need a
 * campaign-contacts aggregation and are shown only on the detail page, so the list stays one cheap
 * query with no counts in its payload.
 */
export class CampaignListItemResponse extends ApiResponse<CampaignListItemResponse> {
  public createdAt: number;
  public name: string;
  public agentId: string;
  public status: CampaignStatus;
  public maxConcurrentCalls?: number;
  public startedAt?: number;
  public endedAt?: number;
  public scheduleTimezone?: string;
  public scheduleStartDate?: string;
  public scheduleEndDate?: string;
  public dailyWindows?: { startTime: string; endTime: string }[];

  /** The entity stores totalCalls, but the list no longer exposes it — keep it out of the payload. */
  @Exclude()
  public totalCalls: number;

  /** Build slim list rows straight from the campaign entities (no counts to fetch). */
  static all(campaigns: CampaignEntity[]): CampaignListItemResponse[] {
    return campaigns.map(
      (campaign) =>
        new CampaignListItemResponse({ ...campaign } as Partial<CampaignListItemResponse>)
    );
  }
}

export interface ListCampaignsResponse {
  items: CampaignListItemResponse[];
  total: number;
  page: number;
  limit: number;
}
