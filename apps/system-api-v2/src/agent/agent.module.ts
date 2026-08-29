import { Module } from '@nestjs/common';
import { AgentServiceModule } from '@repo/shared';
import { AgentDialNumberCacheModule } from 'src/agent/agent-dial-number-cache.module';
import { AgentController } from 'src/agent/agent.controller';

@Module({
  imports: [AgentServiceModule, AgentDialNumberCacheModule],
  controllers: [AgentController],
})
export class AgentModule {}
