import { Module } from '@nestjs/common';
import { LogServiceModule } from '@repo/shared';
import { LogController } from 'src/log/log.controller';

@Module({
  imports: [LogServiceModule],
  controllers: [LogController],
})
export class LogModule {}
