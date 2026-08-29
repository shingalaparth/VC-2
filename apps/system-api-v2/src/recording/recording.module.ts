import { Module } from '@nestjs/common';
import {
  AgentServiceModule,
  CallInfoServiceModule,
  CallServiceModule,
  DidServiceModule,
} from '@repo/shared';
import { ConfigsModule } from 'src/config/config.module';
import { RecordingController } from './recording.controller';
import { RecordingService } from './recording.service';

@Module({
  imports: [
    ConfigsModule,
    CallServiceModule,
    AgentServiceModule,
    DidServiceModule,
    CallInfoServiceModule,
  ],
  controllers: [RecordingController],
  providers: [RecordingService],
  exports: [RecordingService],
})
export class RecordingModule {}
