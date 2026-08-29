import { BaseModel } from '@shared/database/models/base.schema';
import { CampaignContactSchemaType } from '@shared/database/models/campaign-contact/campaign-contact.schema';
import { CampaignContactStatus } from '@shared/enums/campaign-contact-status.enum';
import { Column, Entity, Index } from 'typeorm';

// Compound indexes for the hot dialer queries:
// - { campaignId, status }: claimNextPending / countInFlight / countOpen / per-campaign status counts.
// - { status, dialedAt }: findStuck (reaper) + countInFlightGlobal, which scan across all campaigns.
@Index('campaign_contact_campaignId_status_', ['campaignId', 'status'])
@Index('campaign_contact_status_dialedAt_', ['status', 'dialedAt'])
@Entity('campaign-contacts')
export class CampaignContactEntity
  extends BaseModel<Partial<CampaignContactSchemaType>>
  implements CampaignContactSchemaType
{
  @Index('campaign_contact_campaignId_')
  @Column('string')
  public campaignId: string;

  @Column('string')
  public mobile: string;

  @Column({ type: 'string', nullable: true })
  public custName?: string;

  @Column({ type: 'string', nullable: true })
  public agentName?: string;

  @Column({ type: 'string', nullable: true })
  public intro?: string;

  @Column({
    type: 'enum',
    enum: CampaignContactStatus,
    default: CampaignContactStatus.PENDING,
  })
  public status: CampaignContactStatus;

  @Index('campaign_contact_callId_')
  @Column({ type: 'string', nullable: true })
  public callId?: string;

  @Column({ type: 'string', nullable: true })
  public roomName?: string;

  @Column({ type: 'number', default: 0 })
  public attempts: number;

  @Column({ type: 'number', nullable: true })
  public dialedAt?: number;

  @Column({ type: 'number', nullable: true })
  public endedAt?: number;

  @Column({ type: 'number', nullable: true })
  public durationSecs?: number;

  @Column({ type: 'string', nullable: true })
  public lastError?: string;
}
