import { Module } from '@nestjs/common';
import { TtsServiceModule } from '@repo/shared';
import { TtsController } from 'src/tts/tts.controller';

@Module({
  imports: [TtsServiceModule],
  controllers: [TtsController],
})
export class TtsModule {}
