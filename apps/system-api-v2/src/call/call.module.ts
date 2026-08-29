import { Module } from '@nestjs/common';
import { RedisModule } from '@repo/api';
import { ConfigsModule } from '../config/config.module';
import { CallController } from './call.controller';
import { CallService } from './call.service';

@Module({
  imports: [ConfigsModule, RedisModule],
  controllers: [CallController],
  providers: [CallService],
  exports: [CallService],
})
export class CallModule {}
