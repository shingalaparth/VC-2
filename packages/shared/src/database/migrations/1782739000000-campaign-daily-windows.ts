import { CampaignEntity } from '@shared/database/models/campaign';
import { type MigrationInterface, type QueryRunner } from 'typeorm';

/**
 * The single daily calling window (`dailyStartTime` / `dailyEndTime`) became a list of windows
 * (`dailyWindows`), so a day can have several non-overlapping ranges. Convert every existing
 * single-window campaign into a one-element list and drop the old scalar fields. No-op when there
 * are none.
 */
export class CampaignDailyWindows1782739000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const repo = queryRunner.manager.getMongoRepository(CampaignEntity);
    await repo.updateMany({ dailyStartTime: { $exists: true } }, [
      { $set: { dailyWindows: [{ startTime: '$dailyStartTime', endTime: '$dailyEndTime' }] } },
      { $unset: ['dailyStartTime', 'dailyEndTime'] },
    ]);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Best-effort reverse: collapse back to the first window's open/close.
    const repo = queryRunner.manager.getMongoRepository(CampaignEntity);
    await repo.updateMany({ dailyWindows: { $exists: true } }, [
      {
        $set: {
          dailyStartTime: { $arrayElemAt: ['$dailyWindows.startTime', 0] },
          dailyEndTime: { $arrayElemAt: ['$dailyWindows.endTime', 0] },
        },
      },
      { $unset: 'dailyWindows' },
    ]);
  }
}
