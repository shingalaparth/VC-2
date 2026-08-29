/* eslint-disable no-console */
import { Inject, Injectable, forwardRef } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { AgentEntity } from '@shared/database/models/agent';
import { FuncEntity } from '@shared/database/models/func';
import { AgentFuncService } from '@shared/database/services/agent-func';
import { BaseService } from '@shared/database/services/base.service';
import { FuncService } from '@shared/database/services/func';
import { Repository } from 'typeorm';

@Injectable()
export class AgentService extends BaseService<AgentEntity> {
  public constructor(
    @Inject(getRepositoryToken(AgentEntity))
    repository: Repository<AgentEntity>,
    @Inject(forwardRef(() => AgentFuncService))
    private readonly agentFuncService: AgentFuncService,
    private readonly funcService: FuncService
  ) {
    super(repository);
  }

  public override async removeById(id: string) {
    // Automatically clean up associated agent-function bindings
    await this.agentFuncService.deleteByAgentId(id);

    return super.removeById(id);
  }

  public async getAgentDetailsByDidId(
    didId: string
  ): Promise<{ agent: AgentEntity; functions: FuncEntity[] } | undefined> {
    const agent = await this.repository.findOne({ where: { didId } });

    if (!agent) {
      return undefined;
    }

    const funcs = await this.funcService.getFuncsByAgentId(agent.id);

    return { agent, functions: funcs };
  }

  protected newInstance(data: Partial<AgentEntity>): AgentEntity {
    return new AgentEntity(data);
  }

  public async getAgentById(id: string) {
    return this.repository.findOne({
      where: {
        id,
      },
    });
  }

  public async cloneAgent(id: string): Promise<AgentEntity> {
    const sourceAgent = await this.getAgentById(id);

    if (!sourceAgent) {
      throw new Error(`Agent with id ${id} not found`);
    }

    const clonedName = `${sourceAgent.agentName} - (copy)`;

    const newAgent = await this.create({
      agentName: clonedName,
      agentType: sourceAgent.agentType,
      context: sourceAgent.context,
      introLine: sourceAgent.introLine,
      didId: sourceAgent.didId,
      sttId: sourceAgent.sttId,
      ttsId: sourceAgent.ttsId,
      llmId: sourceAgent.llmId,
      gender: sourceAgent.gender,
      status: sourceAgent.status,
    });

    const associatedFuncs = await this.agentFuncService.findByAgentId(id);

    if (associatedFuncs && associatedFuncs.length > 0) {
      await Promise.all(
        associatedFuncs.map((af) =>
          this.agentFuncService.create({
            agentId: newAgent.id,
            funcId: af.funcId,
          })
        )
      );
    }

    return newAgent;
  }
}
