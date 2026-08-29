import { LoggerProvider } from '@api/modules/logger/logger.provider';
import { Global, Module } from '@nestjs/common';

@Global()
@Module({
  imports: [],
  providers: [LoggerProvider],
  exports: [LoggerProvider],
})
export class LoggerModule {}
