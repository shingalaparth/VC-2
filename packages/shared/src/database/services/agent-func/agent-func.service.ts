import { Inject, Injectable, forwardRef } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { AgentFuncEntity } from '@shared/database/models/agent-func';
import { AgentService } from '@shared/database/services/agent';
import { BaseService } from '@shared/database/services/base.service';
import { FuncService } from '@shared/database/services/func';

import { Repository } from 'typeorm';

@Injectable()
export class AgentFuncService extends BaseService<AgentFuncEntity> {
  public constructor(
    @Inject(getRepositoryToken(AgentFuncEntity))
    repository: Repository<AgentFuncEntity>,
    @Inject(forwardRef(() => AgentService))
    private readonly agentService: AgentService,
    @Inject(forwardRef(() => FuncService))
    private readonly funcService: FuncService
  ) {
    super(repository);
  }

  public findByAgentId(agentId: string) {
    return this.repository.find({
      where: {
        agentId,
      },
    });
  }

  public findByFuncId(funcId: string) {
    return this.repository.find({
      where: {
        funcId,
      },
    });
  }

  public async removeBinding(agentId: string, funcId: string) {
    const result = await this.repository.delete({
      agentId,
      funcId,
    });

    return { isDeleted: +(result.affected || 0) > 0 };
  }

  public async deleteByAgentId(agentId: string) {
    const result = await this.repository.delete({ agentId });

    return { isDeleted: +(result.affected || 0) > 0 };
  }

  protected newInstance(data: Partial<AgentFuncEntity>): AgentFuncEntity {
    return new AgentFuncEntity(data);
  }
}
