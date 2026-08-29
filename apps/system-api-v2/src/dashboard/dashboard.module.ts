import { Module } from '@nestjs/common';
import {
  AgentServiceModule,
  CampaignContactServiceModule,
  CampaignServiceModule,
  UserServiceModule,
} from '@repo/shared';
import { CampaignModule } from 'src/campaign/campaign.module';
import { RecordingModule } from 'src/recording/recording.module';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';

@Module({
  imports: [
    CampaignModule,
    CampaignServiceModule,
    CampaignContactServiceModule,
    AgentServiceModule,
    UserServiceModule,
    RecordingModule,
  ],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}
