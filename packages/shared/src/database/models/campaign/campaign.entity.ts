import { BaseModel } from '@shared/database/models/base.schema';
import { CampaignSchemaType } from '@shared/database/models/campaign/campaign.schema';
import { CampaignStatus } from '@shared/enums/campaign-status.enum';
import { Column, Entity } from 'typeorm';

@Entity('campaigns')
export class CampaignEntity
  extends BaseModel<Partial<CampaignSchemaType>>
  implements CampaignSchemaType
{
  @Column('string')
  public name: string;

  @Column('string')
  public agentId: string;

  @Column({
    type: 'enum',
    enum: CampaignStatus,
    default: CampaignStatus.QUEUED,
  })
  public status: CampaignStatus;

  @Column({ type: 'number', default: 0 })
  public totalCalls: number;

  /**
   * Cap on how many calls this campaign runs at once. Absent → the global default
   * (config.campaign.maxInFlightPerCampaign) is used at dial time. Result counts
   * (completed/failed/no-answer) are counted from campaign-contacts on the fly, not stored here.
   */
  @Column({ type: 'number', nullable: true })
  public maxConcurrentCalls?: number;

  @Column({ type: 'number', nullable: true })
  public startedAt?: number;

  @Column({ type: 'number', nullable: true })
  public endedAt?: number;

  // --- Optional dial schedule. All five fields are set together, or all left out (= dial anytime). ---
  // Stored as the operator's local values + timezone (safe across daylight saving), and checked
  // against the current clock in that timezone at dial time.

  /** IANA timezone, e.g. "America/New_York". */
  @Column({ type: 'string', nullable: true })
  public scheduleTimezone?: string;

  /** Local start date "YYYY-MM-DD" — the first day dialing is allowed. */
  @Column({ type: 'string', nullable: true })
  public scheduleStartDate?: string;

  /** Local end date "YYYY-MM-DD" — the last day dialing is allowed. */
  @Column({ type: 'string', nullable: true })
  public scheduleEndDate?: string;

  /**
   * Local daily calling windows, each an open/close "HH:mm" pair. The same set of windows repeats
   * every day in the date range, e.g. [09:00–11:00, 14:00–16:00, 21:00–23:00].
   */
  @Column('json', { nullable: true })
  public dailyWindows?: { startTime: string; endTime: string }[];
}
