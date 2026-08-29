/* eslint-disable no-console */
import { Inject, Injectable, forwardRef } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { FuncEntity } from '@shared/database/models/func';
import { AgentFuncService } from '@shared/database/services/agent-func';
import { BaseService } from '@shared/database/services/base.service';
import { Repository } from 'typeorm';

@Injectable()
export class FuncService extends BaseService<FuncEntity> {
  public constructor(
    @Inject(getRepositoryToken(FuncEntity))
    repository: Repository<FuncEntity>,
    @Inject(forwardRef(() => AgentFuncService))
    private readonly agentFuncService: AgentFuncService
  ) {
    super(repository);
  }

  public override async removeById(id: string) {
    const isItBindToAnyFunc = await this.agentFuncService.findByFuncId(id);

    if (isItBindToAnyFunc?.length > 0) {
      throw new Error('Func is bind to some agent');
    }

    return super.removeById(id);
  }

  public findBySlug(slugName: string) {
    return this.repository.findOne({ where: { slug: slugName } });
  }

  public async getFuncsByAgentId(agentId: string) {
    const maps = await this.agentFuncService.findByAgentId(agentId);

    if (!maps?.length) {
      return [];
    }

    const funcIds = maps.map((item) => item.funcId);

    return this.repository.find({
      where: {
        id: this.handleInOperation(funcIds),
      },
    });
  }

  public async getFuncById(id: string) {
    const result = await this.repository.findOne({
      where: {
        id,
      },
    });

    return result;
  }

  protected newInstance(data: Partial<FuncEntity>): FuncEntity {
    return new FuncEntity(data);
  }
}
