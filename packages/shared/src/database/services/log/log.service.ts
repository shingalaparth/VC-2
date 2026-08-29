import { Inject, Injectable } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { LogEntity } from '@shared/database/models/log';
import { BaseService } from '@shared/database/services/base.service';
import { Repository } from 'typeorm';

@Injectable()
export class LogService extends BaseService<LogEntity> {
  public constructor(
    @Inject(getRepositoryToken(LogEntity))
    repository: Repository<LogEntity>
  ) {
    super(repository);
  }

  protected newInstance(data: Partial<LogEntity>): LogEntity {
    return new LogEntity(data);
  }
}
