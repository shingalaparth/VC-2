import { Module } from '@nestjs/common';
import { LlmServiceModule } from '@repo/shared';
import { LlmController } from 'src/llm/llm.controller';

@Module({
  imports: [LlmServiceModule],
  controllers: [LlmController],
})
export class LlmModule {}
