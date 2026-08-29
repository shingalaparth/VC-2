import { Module } from '@nestjs/common';
import { RedisModule } from '@repo/api';
import {
  AgentServiceModule,
  CampaignContactServiceModule,
  CampaignServiceModule,
  DidServiceModule,
} from '@repo/shared';
import { AgentDialNumberCacheModule } from '../agent/agent-dial-number-cache.module';
import { CallModule } from '../call/call.module';
import { ConfigsModule } from '../config/config.module';
import { RecordingModule } from '../recording/recording.module';
import { CampaignController } from './campaign.controller';
import { CampaignQueueProducer } from './campaign-queue.provider';
import { CampaignSlotCounter } from './campaign-slot-counter';
import { CampaignService } from './campaign.service';

// The BullMQ consumer (CampaignConsumer) is NOT registered here on purpose. It lives in
// CampaignWorkerModule (the campaign-worker entry), so only the worker process dials; the API just
// adds a fill job when a call ends. Both share this module's CampaignService + CampaignQueueProducer.
@Module({
  imports: [
    CampaignServiceModule,
    CampaignContactServiceModule,
    AgentServiceModule,
    DidServiceModule,
    CallModule,
    ConfigsModule,
    RedisModule,
    AgentDialNumberCacheModule,
    RecordingModule,
  ],
  controllers: [CampaignController],
  providers: [CampaignService, CampaignQueueProducer, CampaignSlotCounter],
  exports: [CampaignService, CampaignQueueProducer],
})
export class CampaignModule {}
