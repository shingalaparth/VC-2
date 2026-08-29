import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { Queue } from 'bullmq';
import { ConfigService } from '../config/config.service';
import {
  buildBullConnection,
  bullPrefix,
  CAMPAIGN_BACKSTOP_SCHEDULER,
  CAMPAIGN_DIAL_QUEUE,
  CampaignJob,
} from './bullmq-connection';

/**
 * The producer side of the campaign-dial queue. Lives in CampaignModule so both roles can add jobs:
 * the API adds a fill when a call ends (the event that drives dialing), the worker adds fills from
 * the backstop. Only the worker (CampaignConsumer) reads them.
 */
@Injectable()
export class CampaignQueueProducer implements OnModuleDestroy {
  private readonly logger = new Logger(CampaignQueueProducer.name);
  private readonly queue: Queue;

  constructor(private readonly config: ConfigService) {
    this.queue = new Queue(CAMPAIGN_DIAL_QUEUE, {
      connection: buildBullConnection(config),
      prefix: bullPrefix(config),
      defaultJobOptions: {
        removeOnComplete: true,
        removeOnFail: { count: 500 },
      },
    });
  }

  /** The underlying queue (used for job-count metrics). */
  getQueue(): Queue {
    return this.queue;
  }

  /** Queue depth by state (waiting/active/completed/failed/delayed), for monitoring. */
  getJobCounts(): Promise<Record<string, number>> {
    return this.queue.getJobCounts();
  }

  /**
   * Add a fill job for a campaign. The jobId `fill-{id}` dedups: while a fill for this campaign is
   * still waiting or running, repeat adds do nothing; `removeOnComplete` frees the id once it's done.
   * So a slot freed *during* a running fill gets picked up by the next event or the backstop.
   * Errors here are logged, not thrown — the backstop still keeps the campaign moving.
   */
  async enqueueFill(campaignId: string): Promise<void> {
    try {
      await this.queue.add(
        CampaignJob.Fill,
        { campaignId },
        {
          jobId: `fill-${campaignId}`,
          attempts: 3,
          backoff: { type: 'exponential', delay: 2000 },
        }
      );
      this.logger.debug(`fill enqueued for campaign=${campaignId}`);
    } catch (error) {
      this.logger.error(
        `enqueueFill failed for campaign=${campaignId}: ${this.errorMessage(error)}`
      );
    }
  }

  /**
   * Try to remove a campaign's waiting fill job (used when the campaign is deleted), so the worker
   * doesn't wake up for a campaign that's gone. A fill that's already *running* can't be removed,
   * but its handler just does nothing once the campaign row is gone.
   */
  async removeFill(campaignId: string): Promise<void> {
    try {
      await this.queue.remove(`fill-${campaignId}`);
    } catch (error) {
      this.logger.warn(`removeFill failed for campaign=${campaignId}: ${this.errorMessage(error)}`);
    }
  }

  /** Register the repeatable backstop (keyed by scheduler id — safe to call on every boot). */
  async upsertBackstopScheduler(): Promise<void> {
    const everyMs = this.config.campaign.backstopIntervalSec * 1000;
    await this.queue.upsertJobScheduler(
      CAMPAIGN_BACKSTOP_SCHEDULER,
      { every: everyMs },
      {
        name: CampaignJob.Backstop,
        opts: { removeOnComplete: true, removeOnFail: { count: 100 } },
      }
    );
  }

  async onModuleDestroy(): Promise<void> {
    await this.queue.close();
  }

  private errorMessage(error: unknown): string {
    return error instanceof Error ? error.message : String(error);
  }
}
