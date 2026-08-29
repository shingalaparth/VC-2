import { Module } from '@nestjs/common';
import { RedisModule } from '@repo/api';
import { AgentServiceModule, CallInfoServiceModule, DidServiceModule } from '@repo/shared';
import { DidController } from './did.controller';

@Module({
  imports: [DidServiceModule, AgentServiceModule, CallInfoServiceModule, RedisModule],
  controllers: [DidController],
})
export class DidModule {}
