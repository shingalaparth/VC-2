import { Inject, Injectable } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { CallInfoEntity } from '@shared/database/models/call-info';
import { BaseService } from '@shared/database/services/base.service';
import { Repository } from 'typeorm';

@Injectable()
export class CallInfoService extends BaseService<CallInfoEntity> {
  public constructor(
    @Inject(getRepositoryToken(CallInfoEntity))
    repository: Repository<CallInfoEntity>
  ) {
    super(repository);
  }

  protected newInstance(data: Partial<CallInfoEntity>): CallInfoEntity {
    return new CallInfoEntity(data);
  }
}
