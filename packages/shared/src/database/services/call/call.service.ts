import { Inject, Injectable } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { CallEntity } from '@shared/database/models/call';
import { BaseService } from '@shared/database/services/base.service';
import { Repository } from 'typeorm';

@Injectable()
export class CallService extends BaseService<CallEntity> {
  public constructor(
    @Inject(getRepositoryToken(CallEntity))
    repository: Repository<CallEntity>
  ) {
    super(repository);
  }

  protected newInstance(data: Partial<CallEntity>): CallEntity {
    return new CallEntity(data);
  }
}
