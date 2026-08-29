import { Inject, Injectable } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { CampaignEntity } from '@shared/database/models/campaign';
import { BaseService } from '@shared/database/services/base.service';
import { CampaignStatus } from '@shared/enums/campaign-status.enum';
import type { FindOptionsWhere } from 'typeorm';
import { MongoRepository, Repository } from 'typeorm';

@Injectable()
export class CampaignService extends BaseService<CampaignEntity> {
  public constructor(
    @Inject(getRepositoryToken(CampaignEntity))
    repository: Repository<CampaignEntity>
  ) {
    super(repository);
  }

  /**
   * Campaigns the worker should keep working on: queued, running, idle (waiting for the daily
   * calling window), or manually paused. Idle/paused campaigns are still "not finished" — the
   * dialer reopens an idle one automatically and short-circuits a paused one.
   */
  public findActive() {
    return this.repository.find({
      where: {
        status: this.handleInOperation([
          CampaignStatus.QUEUED,
          CampaignStatus.RUNNING,
          CampaignStatus.IDLE,
          CampaignStatus.PAUSED,
        ]),
      },
    });
  }

  /**
   * Move an *active* campaign (QUEUED/RUNNING/IDLE/PAUSED) to COMPLETED in one step. The status
   * filter makes it do nothing if the campaign is already finished or if two fills race, so it never
   * completes twice or overwrites EXPIRED/FAILED. Returns true if it actually changed. Mongo-only:
   * the raw findOneAndUpdate skips the @BeforeUpdate hook, so we bump updatedAt/vc ourselves.
   */
  public async markCompletedIfActive(campaignId: string): Promise<boolean> {
    const now = Date.now();
    const repo = this.repository as unknown as MongoRepository<CampaignEntity>;

    const result = (await repo.findOneAndUpdate(
      {
        id: campaignId,
        status: {
          $in: [
            CampaignStatus.QUEUED,
            CampaignStatus.RUNNING,
            CampaignStatus.IDLE,
            CampaignStatus.PAUSED,
          ],
        },
      },
      { $set: { status: CampaignStatus.COMPLETED, endedAt: now, updatedAt: now }, $inc: { vc: 1 } },
      { returnDocument: 'after' }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    )) as any;

    const doc = result && typeof result === 'object' && 'value' in result ? result.value : result;

    return !!doc;
  }

  /** Find campaigns with paging, sorting, and an optional name search. */
  public async findPaginated(
    skip: number,
    limit: number,
    sortBy: keyof CampaignEntity,
    sortOrder: 'ASC' | 'DESC',
    search?: string
  ): Promise<[CampaignEntity[], number]> {
    const where = (search
      ? { name: { $regex: this.escapeRegex(search), $options: 'i' } }
      : {}) as unknown as FindOptionsWhere<CampaignEntity>;

    const [items, total] = await Promise.all([
      this.repository.find({ where, order: { [sortBy]: sortOrder }, skip, take: limit }),
      this.repository.countBy(where),
    ]);

    return [items, total];
  }

  /** Escape regex special characters so the search term is matched literally. */
  private escapeRegex(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  protected newInstance(data: Partial<CampaignEntity>): CampaignEntity {
    return new CampaignEntity(data);
  }
}
