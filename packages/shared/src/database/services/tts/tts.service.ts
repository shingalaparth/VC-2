import { Inject, Injectable } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { TtsEntity } from '@shared/database/models/tts';
import { BaseService } from '@shared/database/services/base.service';
import { Repository } from 'typeorm';

@Injectable()
export class TtsService extends BaseService<TtsEntity> {
  public constructor(
    @Inject(getRepositoryToken(TtsEntity))
    repository: Repository<TtsEntity>
  ) {
    super(repository);
  }

  protected newInstance(data: Partial<TtsEntity>): TtsEntity {
    return new TtsEntity(data);
  }
}
