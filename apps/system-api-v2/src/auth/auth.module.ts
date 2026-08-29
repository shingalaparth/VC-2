import { Module } from '@nestjs/common';
import { AuthServiceModule } from '@repo/shared';
import { AuthController } from './auth.controller';

@Module({
  imports: [AuthServiceModule],
  controllers: [AuthController],
})
export class AuthModule {}
