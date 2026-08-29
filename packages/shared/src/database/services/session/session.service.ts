import { Inject, Injectable } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { SessionEntity } from '@shared/database/models/session';
import { BaseService } from '@shared/database/services/base.service';
import { Repository } from 'typeorm';

@Injectable()
export class SessionService extends BaseService<SessionEntity> {
  public constructor(
    @Inject(getRepositoryToken(SessionEntity))
    repository: Repository<SessionEntity>
  ) {
    super(repository);
  }

  public findActiveSessionByUserIdAndRefreshToken(refreshToken: string) {
    return this.repository.findOne({
      where: {
        refreshToken,
        active: true,
        // refreshTokenExpiresAt: MoreThanOrEqual(new Date().getTime()),
      },
    });
  }

  public findActiveSessionByUserIdAndAccessToken(accessToken: string, userId: string) {
    return this.repository.findOne({
      where: {
        accessToken,
        user: userId,
        active: true,
        // refreshTokenExpiresAt: MoreThanOrEqual(new Date().getTime()),
      },
    });
  }

  protected newInstance(data: Partial<SessionEntity>): SessionEntity {
    return new SessionEntity(data);
  }
}
