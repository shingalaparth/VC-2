import { ConfigProvider } from '@api/modules/config/config.provider';
import { Global, Module } from '@nestjs/common';

@Global()
@Module({
  providers: [ConfigProvider],
  exports: [ConfigProvider],
})
export class ConfigModule {}
