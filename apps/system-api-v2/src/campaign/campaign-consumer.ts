import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { Job, Worker } from 'bullmq';
import { ConfigService } from '../config/config.service';
import {
  buildBullConnection,
  bullPrefix,
  CAMPAIGN_DIAL_QUEUE,
  CampaignJob,
} from './bullmq-connection';
import { CampaignQueueProducer } from './campaign-queue.provider';
import { CampaignService } from './campaign.service';

/**
 * The consumer side of the campaign-dial queue. Registered ONLY in CampaignWorkerModule (the
 * campaign-worker entry), so only the worker process dials — the API just produces jobs. It sends
 * `fill` jobs to fillCampaign and the repeatable `backstop` job to processBackstop. With several
 * worker replicas, BullMQ spreads the jobs across them; correctness per campaign comes from the
 * atomic contact claim and the atomic slot reserve, not from one worker being in charge.
 */
@Injectable()
export class CampaignConsumer implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(CampaignConsumer.name);
  private worker?: Worker;

  constructor(
    private readonly config: ConfigService,
    private readonly campaignService: CampaignService,
    private readonly producer: CampaignQueueProducer
  ) {}

  async onModuleInit(): Promise<void> {
    this.worker = new Worker(CAMPAIGN_DIAL_QUEUE, (job: Job) => this.process(job), {
      connection: buildBullConnection(this.config),
      prefix: bullPrefix(this.config),
      concurrency: this.config.campaign.queueConcurrency,
      autorun: false,
    });

    this.worker.on('failed', (job, err) => {
      this.logger.error(`job ${job?.name}#${job?.id} failed: ${err?.message}`);
    });

    await this.producer.upsertBackstopScheduler();

    if (this.config.env === 'test') {
      this.logger.warn('NODE_ENV=test: campaign-dial worker registered but not running');
      return;
    }

    this.worker.run().catch((error) => {
      this.logger.error(`campaign-dial worker stopped: ${this.errorMessage(error)}`);
    });
    this.logger.log(
      `campaign-dial worker running (concurrency=${this.config.campaign.queueConcurrency}, ` +
        `backstop=${this.config.campaign.backstopIntervalSec}s)`
    );
  }

  private async process(job: Job): Promise<void> {
    if (job.name === CampaignJob.Backstop) {
      await this.campaignService.processBackstop();
      return;
    }

    const { campaignId } = job.data as { campaignId?: string };
    if (campaignId) {
      this.logger.debug(`picked up fill job ${job.id} for campaign=${campaignId}`);
      await this.campaignService.fillCampaign(campaignId);
    }
  }

  async onModuleDestroy(): Promise<void> {
    if (this.worker) await this.worker.close();
  }

  private errorMessage(error: unknown): string {
    return error instanceof Error ? error.message : String(error);
  }
}
