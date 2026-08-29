import { Injectable } from '@nestjs/common';
import { RedisProvider } from '@repo/api';

/** Result of one reserve attempt. */
export const ReserveResult = {
  /** Got a slot (both counters bumped) — go ahead and dial. */
  RESERVED: 1,
  /** This campaign is already at its own cap — stop filling it. */
  CAMPAIGN_FULL: 0,
  /** The global cap is full — stop; other campaigns may free up room later. */
  GLOBAL_FULL: -1,
  /** A counter was missing — the caller must rebuild it from the DB before trying again. */
  COUNTER_MISSING: -2,
} as const;

/**
 * Counts how many calls are live (dialing or answered) using Redis counters, so the dialer can
 * check free room with one fast read instead of counting rows. Two counters:
 *  - per-campaign `campaign:inflight:{id}` — the cap for one campaign.
 *  - global `campaign:inflight:global`     — a hard limit across ALL campaigns (protects the SIP trunk).
 *
 * A call lasts minutes but a BullMQ job finishes in ms, so BullMQ's own concurrency can't limit live
 * calls — these counters do that job. The DB stays the source of truth: each counter expires and is
 * rebuilt from a DB count when it goes missing, so it heals itself after drift or a Redis restart.
 * Rule: every call reserves once (before it starts) and releases once (when it ends, fails, or is
 * reaped), and reserve/release always touch BOTH counters together.
 */
@Injectable()
export class CampaignSlotCounter {
  /** Counters expire after this many seconds, then get rebuilt from the database. */
  private static readonly TTL_SEC = 600;

  private static readonly GLOBAL_KEY = 'campaign:inflight:global';

  /**
   * Check both counters and reserve a slot in one atomic step. Returns a {@link ReserveResult}.
   * Both keys must already exist (the caller rebuilds them from the DB when missing) — a missing key
   * returns COUNTER_MISSING instead of treating it as 0, which would over-dial after the counter
   * expired while calls are still live. Never goes past either cap.
   */
  private static readonly RESERVE_LUA =
    "local p = redis.call('get', KEYS[1]) " +
    "local g = redis.call('get', KEYS[2]) " +
    'if p == false or g == false then return -2 end ' +
    'if tonumber(p) >= tonumber(ARGV[1]) then return 0 end ' +
    'if tonumber(g) >= tonumber(ARGV[2]) then return -1 end ' +
    "redis.call('incr', KEYS[1]) " +
    "redis.call('incr', KEYS[2]) " +
    'return 1';

  /** Drop both counters by one, each floored at 0 and skipped if missing (never go negative). */
  private static readonly RELEASE_BOTH_LUA =
    'local function dec(k) ' +
    "local v = redis.call('get', k) " +
    'if v == false then return end ' +
    'if tonumber(v) <= 0 then return end ' +
    "redis.call('decr', k) end " +
    'dec(KEYS[1]) dec(KEYS[2]) return 1';

  /**
   * Forget a campaign on delete: remove its per-campaign key and take its still-live calls off the
   * global counter. `decrby` keeps the global key's TTL; the amount is clamped to the current value
   * so the global never goes negative. The abandoned calls' later updates do nothing (their contacts
   * are gone), so this is the only place those slots come back.
   */
  private static readonly CLEAR_CAMPAIGN_LUA =
    "redis.call('del', KEYS[1]) " +
    "local g = redis.call('get', KEYS[2]) " +
    'if g == false then return 1 end ' +
    'local n = tonumber(ARGV[1]) ' +
    'if n < 1 then return 1 end ' +
    'local cur = tonumber(g) ' +
    'if cur < n then n = cur end ' +
    "redis.call('decrby', KEYS[2], n) return 1";

  constructor(private readonly redis: RedisProvider) {}

  private key(campaignId: string): string {
    return `campaign:inflight:${campaignId}`;
  }

  /** Read the per-campaign count, or null if it's gone (caller should rebuild from the DB). */
  async peek(campaignId: string): Promise<number | null> {
    const raw = await this.redis.getClient().get(this.key(campaignId));
    return raw === null ? null : Number(raw);
  }

  /** Read the global count, or null if it's gone (caller should rebuild from the DB). */
  async peekGlobal(): Promise<number | null> {
    const raw = await this.redis.getClient().get(CampaignSlotCounter.GLOBAL_KEY);
    return raw === null ? null : Number(raw);
  }

  /** Set the per-campaign counter to the real DB value and restart its expiry. */
  async reconcile(campaignId: string, inFlight: number): Promise<void> {
    await this.redis
      .getClient()
      .set(this.key(campaignId), Math.max(0, inFlight), 'EX', CampaignSlotCounter.TTL_SEC);
  }

  /** Set the global counter to the real DB value and restart its expiry. */
  async reconcileGlobal(inFlight: number): Promise<void> {
    await this.redis
      .getClient()
      .set(
        CampaignSlotCounter.GLOBAL_KEY,
        Math.max(0, inFlight),
        'EX',
        CampaignSlotCounter.TTL_SEC
      );
  }

  /** Reserve one slot against both the per-campaign and global caps, in one atomic step. */
  async reserveWithCaps(campaignId: string, perMax: number, globalMax: number): Promise<number> {
    const result = await this.redis
      .getClient()
      .eval(
        CampaignSlotCounter.RESERVE_LUA,
        2,
        this.key(campaignId),
        CampaignSlotCounter.GLOBAL_KEY,
        perMax,
        globalMax
      );
    return Number(result);
  }

  /** Free one slot (a call ended, failed, or was reaped): drop both counters, floored at 0. */
  async releaseBoth(campaignId: string): Promise<void> {
    await this.redis
      .getClient()
      .eval(
        CampaignSlotCounter.RELEASE_BOTH_LUA,
        2,
        this.key(campaignId),
        CampaignSlotCounter.GLOBAL_KEY
      );
  }

  /**
   * Drop a deleted campaign's counter and hand its `inFlight` abandoned calls back to the global
   * counter, so deleting a running campaign doesn't leave that global room stuck until the counter
   * expires.
   */
  async clearCampaign(campaignId: string, inFlight: number): Promise<void> {
    await this.redis
      .getClient()
      .eval(
        CampaignSlotCounter.CLEAR_CAMPAIGN_LUA,
        2,
        this.key(campaignId),
        CampaignSlotCounter.GLOBAL_KEY,
        Math.max(0, inFlight)
      );
  }
}
