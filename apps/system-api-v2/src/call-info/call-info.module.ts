import { Module } from '@nestjs/common';
import { CallInfoServiceModule } from '@repo/shared';
import { CallInfoController } from 'src/call-info/call-info.controller';

@Module({
  imports: [CallInfoServiceModule],
  controllers: [CallInfoController],
})
export class CallInfoModule {}
