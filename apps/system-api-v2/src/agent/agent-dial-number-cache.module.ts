import { Module } from '@nestjs/common';
import { RedisModule } from '@repo/api';
import { AgentDialNumberCache } from './agent-dial-number-cache';

/**
 * Provides the agent "call from" number cache to other modules.
 * Used by AgentModule (clears it on update) and CampaignModule (reads it while dialing),
 * so those two modules don't have to depend on each other.
 */
@Module({
  imports: [RedisModule],
  providers: [AgentDialNumberCache],
  exports: [AgentDialNumberCache],
})
export class AgentDialNumberCacheModule {}
