import { ApiResponse, CampaignContactEntity, CampaignContactStatus } from '@repo/shared';

/**
 * Per-contact read model for the campaign detail page. Exposes the dial outcome only — internal
 * plumbing (roomName/intro/agentName/campaignId) is deliberately left out.
 */
export class CampaignContactResponse extends ApiResponse<CampaignContactResponse> {
  public createdAt: number;
  public mobile: string;
  public status: CampaignContactStatus;
  public attempts: number;
  public custName?: string;
  public callId?: string;
  public dialedAt?: number;
  public endedAt?: number;
  public durationSecs?: number;
  public lastError?: string;

  static from(contact: CampaignContactEntity): CampaignContactResponse {
    return new CampaignContactResponse({ ...contact } as Partial<CampaignContactResponse>);
  }

  static all(contacts: CampaignContactEntity[]): CampaignContactResponse[] {
    return contacts.map((contact) => CampaignContactResponse.from(contact));
  }
}

export interface ListCampaignContactsResponse {
  items: CampaignContactResponse[];
  total: number;
  page: number;
  limit: number;
}
