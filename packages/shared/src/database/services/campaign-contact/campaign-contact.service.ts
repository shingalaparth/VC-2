import { Inject, Injectable } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { CampaignContactEntity } from '@shared/database/models/campaign-contact';
import { BaseService } from '@shared/database/services/base.service';
import { CampaignContactStatus } from '@shared/enums/campaign-contact-status.enum';
import type { FindOptionsWhere } from 'typeorm';
import { MongoRepository, Repository } from 'typeorm';

@Injectable()
export class CampaignContactService extends BaseService<CampaignContactEntity> {
  public constructor(
    @Inject(getRepositoryToken(CampaignContactEntity))
    repository: Repository<CampaignContactEntity>
  ) {
    super(repository);
  }

  /** Contacts holding a live slot right now (dialing or answered) for one campaign. */
  public countInFlight(campaignId: string) {
    return this.repository.countBy({
      campaignId,
      status: this.handleInOperation([
        CampaignContactStatus.DIALING,
        CampaignContactStatus.ANSWERED,
      ]),
    });
  }

  /** Insert many contacts at once, in chunks so we stay under Mongo's 16MB write limit. */
  public async bulkCreate(rows: Partial<CampaignContactEntity>[]): Promise<void> {
    const CHUNK_SIZE = 500;

    for (let i = 0; i < rows.length; i += CHUNK_SIZE) {
      const entities = rows.slice(i, i + CHUNK_SIZE).map((row) => this.newInstance(row));
      await this.repository.save(entities);
    }
  }

  /** Delete every contact belonging to a campaign. */
  public async deleteByCampaignId(campaignId: string): Promise<number> {
    const result = await this.repository.delete({
      campaignId,
    } as unknown as FindOptionsWhere<CampaignContactEntity>);

    return +(result.affected || 0);
  }

  /** Next N contacts waiting to be dialed. */
  public findPending(campaignId: string, limit: number) {
    return this.repository.find({
      where: { campaignId, status: CampaignContactStatus.PENDING },
      take: limit,
    });
  }

  /**
   * Grab the next PENDING contact and flip it to DIALING in a single findOneAndUpdate, so two
   * workers (or a backstop tick and a callback refill) can never grab the same row. Returns the
   * claimed contact, or null if none are left. Mongo-only.
   */
  public async claimNextPending(campaignId: string): Promise<CampaignContactEntity | null> {
    const now = Date.now();
    const repo = this.repository as unknown as MongoRepository<CampaignContactEntity>;

    // findOneAndUpdate goes straight to the Mongo driver: `query` is the raw filter and the
    // @BeforeUpdate hook is skipped, so we bump updatedAt/vc here ourselves.
    const result = (await repo.findOneAndUpdate(
      { campaignId, status: CampaignContactStatus.PENDING },
      {
        $set: { status: CampaignContactStatus.DIALING, dialedAt: now, updatedAt: now },
        $inc: { attempts: 1, vc: 1 },
      },
      { returnDocument: 'after' }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    )) as any;

    // Driver v6/v7 return the document (or null) directly; v5 wraps it in `{ value }`. Handle both.
    const doc = result && typeof result === 'object' && 'value' in result ? result.value : result;

    return doc ? this.newInstance(doc) : null;
  }

  /**
   * Contacts stuck in a dial slot past the timeout (a pipecat callback that never arrived). The
   * backstop force-closes these so the slot frees up and the campaign keeps moving.
   */
  public findStuck(cutoff: number) {
    return this.repository.find({
      where: {
        status: this.handleInOperation([
          CampaignContactStatus.DIALING,
          CampaignContactStatus.ANSWERED,
        ]),
        dialedAt: this.handleLessThanOperation(cutoff),
      },
    });
  }

  /** How many contacts are still not finished (pending or live). */
  public countOpen(campaignId: string) {
    return this.repository.countBy({
      campaignId,
      status: this.handleInOperation([
        CampaignContactStatus.PENDING,
        CampaignContactStatus.DIALING,
        CampaignContactStatus.ANSWERED,
      ]),
    });
  }

  public countByStatus(campaignId: string, status: CampaignContactStatus) {
    return this.repository.countBy({ campaignId, status });
  }

  /** Live calls (dialing or answered) across ALL campaigns — used to rebuild the global counter. */
  public countInFlightGlobal() {
    return this.repository.countBy({
      status: this.handleInOperation([
        CampaignContactStatus.DIALING,
        CampaignContactStatus.ANSWERED,
      ]),
    });
  }

  /**
   * Count contacts per status for one campaign, worked out on the fly (the campaign no longer stores
   * completed/failed tallies). Returns a map keyed by status; a status with no rows is just absent.
   */
  public async statusCounts(campaignId: string): Promise<Record<string, number>> {
    const repo = this.repository as unknown as MongoRepository<CampaignContactEntity>;
    const rows = (await repo
      .aggregate([{ $match: { campaignId } }, { $group: { _id: '$status', count: { $sum: 1 } } }])
      .toArray()) as unknown as Array<{ _id: string; count: number }>;

    const counts: Record<string, number> = {};

    for (const row of rows) {
      counts[row._id] = row.count;
    }

    return counts;
  }

  /** Count terminal contacts grouped by status where endedAt is on or after `sinceMs`. */
  public async terminalStatusCountsSince(sinceMs: number): Promise<Record<string, number>> {
    const repo = this.repository as unknown as MongoRepository<CampaignContactEntity>;
    const rows = (await repo
      .aggregate([
        {
          $match: {
            endedAt: { $gte: sinceMs },
            status: {
              $in: [
                CampaignContactStatus.COMPLETED,
                CampaignContactStatus.VOICEMAIL,
                CampaignContactStatus.NO_ANSWER,
                CampaignContactStatus.FAILED,
              ],
            },
          },
        },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ])
      .toArray()) as unknown as Array<{ _id: string; count: number }>;

    const counts: Record<string, number> = {};

    for (const row of rows) {
      counts[row._id] = row.count;
    }

    return counts;
  }

  /** Average call duration (seconds) for contacts that ended on or after `sinceMs`. */
  public async averageDurationSince(sinceMs: number): Promise<number> {
    const repo = this.repository as unknown as MongoRepository<CampaignContactEntity>;
    const rows = (await repo
      .aggregate([
        {
          $match: {
            endedAt: { $gte: sinceMs },
            durationSecs: { $gt: 0 },
          },
        },
        { $group: { _id: null, avg: { $avg: '$durationSecs' } } },
      ])
      .toArray()) as unknown as Array<{ avg?: number }>;

    return Math.round(rows[0]?.avg ?? 0);
  }

  /** Map callId -> contact status for a batch lookup (recent activity). */
  public async findStatusByCallIds(
    callIds: string[]
  ): Promise<Record<string, CampaignContactStatus>> {
    if (!callIds.length) {
      return {};
    }

    const contacts = await this.repository.find({
      where: {
        callId: this.handleInOperation(callIds),
      } as unknown as FindOptionsWhere<CampaignContactEntity>,
    });

    const map: Record<string, CampaignContactStatus> = {};

    for (const contact of contacts) {
      if (contact.callId) {
        map[contact.callId] = contact.status;
      }
    }

    return map;
  }

  public findByCallId(callId: string) {
    return this.repository.findOne({ where: { callId } });
  }

  /** Find all callIds associated with a campaign (for cleanup). */
  public async findCallIdsByCampaignId(campaignId: string): Promise<string[]> {
    const repo = this.repository as unknown as MongoRepository<CampaignContactEntity>;
    const rows = (await repo
      .aggregate([
        { $match: { campaignId, callId: { $exists: true, $ne: null } } },
        { $project: { callId: 1, _id: 0 } },
      ])
      .toArray()) as unknown as Array<{ callId?: string }>;

    return rows.map((r) => r.callId).filter((id): id is string => Boolean(id));
  }

  /**
   * One campaign's contacts with paging and sorting, optionally narrowed to a single status and/or a
   * phone-number substring. Hits the { campaignId, status } compound index. Returns [items, total]
   * for the matched filter.
   */
  public async findPaginatedByCampaign(
    campaignId: string,
    skip: number,
    limit: number,
    sortBy: keyof CampaignContactEntity,
    sortOrder: 'ASC' | 'DESC',
    status?: CampaignContactStatus,
    search?: string
  ): Promise<[CampaignContactEntity[], number]> {
    const where = {
      campaignId,
      ...(status ? { status } : {}),
      ...(search ? { mobile: { $regex: this.escapeRegex(search), $options: 'i' } } : {}),
    } as unknown as FindOptionsWhere<CampaignContactEntity>;

    const [items, total] = await Promise.all([
      this.repository.find({ where, order: { [sortBy]: sortOrder }, skip, take: limit }),
      this.repository.countBy(where),
    ]);

    return [items, total];
  }

  /** Escape regex special characters so a search term is matched literally. */
  private escapeRegex(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  protected newInstance(data: Partial<CampaignContactEntity>): CampaignContactEntity {
    return new CampaignContactEntity(data);
  }
}
