import { Module } from '@nestjs/common';
import { FuncServiceModule } from '@repo/shared';
import { FuncController } from 'src/func/func.controller';

@Module({
  imports: [FuncServiceModule],
  controllers: [FuncController],
})
export class FuncModule {}
