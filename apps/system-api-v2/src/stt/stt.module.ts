import { Module } from '@nestjs/common';
import { SttServiceModule } from '@repo/shared';
import { SttController } from 'src/stt/stt.controller';

@Module({
  imports: [SttServiceModule],
  controllers: [SttController],
})
export class SttModule {}
