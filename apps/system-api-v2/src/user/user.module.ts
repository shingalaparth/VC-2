import { Module } from '@nestjs/common';
import { UserServiceModule } from '@repo/shared';
import { UserController } from 'src/user/user.controller';

@Module({
  imports: [UserServiceModule],
  controllers: [UserController],
})
export class UsersModule {}
