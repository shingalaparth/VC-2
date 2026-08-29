import type { ConnectionOptions } from 'bullmq';
import { ConfigService } from '../config/config.service';

/** The single queue that drives all campaign dialing. */
export const CAMPAIGN_DIAL_QUEUE = 'campaign-dial';

/** Job names on the campaign-dial queue. */
export const CampaignJob = {
  /** Dial enough contacts to fill a campaign's free slots. jobId `fill-{campaignId}` (deduped). */
  Fill: 'fill',
  /** Repeatable backup job: clear stuck calls, fix counters, refill, sweep finished campaigns. */
  Backstop: 'backstop',
} as const;

/** Fixed scheduler id for the repeatable backstop (same id across all worker replicas). */
export const CAMPAIGN_BACKSTOP_SCHEDULER = 'campaign-backstop';

/**
 * Builds BullMQ connection options from the app's Redis config. BullMQ's blocking Worker needs
 * `maxRetriesPerRequest: null`, which is why we can't reuse the existing RedisProvider client (it's
 * built without it). BullMQ owns and closes these connections itself.
 */
export function buildBullConnection(config: ConfigService): ConnectionOptions {
  const redis = config.redis;
  return {
    host: redis.host,
    port: redis.port,
    ...(redis.username ? { username: redis.username } : {}),
    ...(redis.password ? { password: redis.password } : {}),
    ...(redis.tls ? { tls: {} } : {}),
    maxRetriesPerRequest: null,
  };
}

/** Prefix BullMQ keys per environment so a shared Redis (nonprod/prod) never mixes up jobs. */
export function bullPrefix(config: ConfigService): string {
  return `${config.env}:bull`;
}
