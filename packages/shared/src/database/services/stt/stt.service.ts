import { Inject, Injectable } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { SttEntity } from '@shared/database/models/stt/stt.entity';
import { BaseService } from '@shared/database/services/base.service';
import { Repository } from 'typeorm';

@Injectable()
export class SttService extends BaseService<SttEntity> {
  public constructor(
    @Inject(getRepositoryToken(SttEntity))
    repository: Repository<SttEntity>
  ) {
    super(repository);
  }

  protected newInstance(data: Partial<SttEntity>): SttEntity {
    return new SttEntity(data);
  }
}
