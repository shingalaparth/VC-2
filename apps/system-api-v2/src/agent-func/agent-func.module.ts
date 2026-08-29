import { Module } from '@nestjs/common';
import { AgentFuncServiceModule, AgentServiceModule, FuncServiceModule } from '@repo/shared';
import { AgentFuncController } from 'src/agent-func/agent-func.controller';

@Module({
  imports: [AgentServiceModule, FuncServiceModule, AgentFuncServiceModule],
  controllers: [AgentFuncController],
})
export class AgentFuncModule {}
