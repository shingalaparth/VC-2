import { ConfigModule } from '@api/modules/config/config.module';
import { LoggerModule } from '@api/modules/logger/logger.module';
import { RedisProvider } from '@api/modules/redis/redis.provider';
import { Module } from '@nestjs/common';

@Module({
  imports: [ConfigModule, LoggerModule],
  providers: [RedisProvider],
  exports: [RedisProvider],
})
export class RedisModule {}
