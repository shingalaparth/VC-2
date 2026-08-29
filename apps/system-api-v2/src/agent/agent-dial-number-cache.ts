import { Injectable } from '@nestjs/common';
import { RedisProvider } from '@repo/api';

/**
 * Saves each agent's "call from" number in Redis so we don't hit the DB every call.
 * Key: `agent:fromnumber:{agentId}`.
 *
 * Stays correct because: we delete it when the agent is updated, and it also
 * auto-expires after a few minutes as a safety net.
 */
@Injectable()
export class AgentDialNumberCache {
  /** Saved number auto-expires after this many seconds (5 min safety net). */
  private static readonly TTL_SEC = 300;

  constructor(private readonly redis: RedisProvider) {}

  /** Redis key for this agent's number. */
  private key(agentId: string): string {
    return `agent:fromnumber:${agentId}`;
  }

  /** Read the saved number, or null if not saved yet. */
  async get(agentId: string): Promise<string | null> {
    return this.redis.getClient().get(this.key(agentId));
  }

  /** Save the number (auto-expires after TTL_SEC). */
  async set(agentId: string, fromNumber: string): Promise<void> {
    await this.redis
      .getClient()
      .set(this.key(agentId), fromNumber, 'EX', AgentDialNumberCache.TTL_SEC);
  }

  /** Delete the saved number so the next call looks it up fresh. */
  async invalidate(agentId: string): Promise<void> {
    await this.redis.getClient().del(this.key(agentId));
  }
}
