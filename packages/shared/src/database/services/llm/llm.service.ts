import { Inject, Injectable } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { LlmEntity } from '@shared/database/models/llm';
import { BaseService } from '@shared/database/services/base.service';
import { Repository } from 'typeorm';

@Injectable()
export class LlmService extends BaseService<LlmEntity> {
  public constructor(
    @Inject(getRepositoryToken(LlmEntity))
    repository: Repository<LlmEntity>
  ) {
    super(repository);
  }

  protected newInstance(data: Partial<LlmEntity>): LlmEntity {
    return new LlmEntity(data);
  }
}
