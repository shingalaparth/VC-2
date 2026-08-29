import { CampaignEntity } from '@shared/database/models/campaign';
import { CampaignStatus } from '@shared/enums/campaign-status.enum';
import { type MigrationInterface, type QueryRunner } from 'typeorm';

/**
 * Before this change, PAUSED was set automatically when a campaign was outside its daily calling
 * window. That meaning now lives in the new IDLE status, and PAUSED is reserved for a manual,
 * sticky user pause. So every existing PAUSED campaign is really a window-pause → re-classify it
 * as IDLE. No-op when there are none.
 */
export class ReclassifyPausedToIdle1782738677920 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const repo = queryRunner.manager.getMongoRepository(CampaignEntity);
    await repo.updateMany(
      { status: CampaignStatus.PAUSED },
      { $set: { status: CampaignStatus.IDLE } }
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Best-effort revert to the old single-status meaning.
    const repo = queryRunner.manager.getMongoRepository(CampaignEntity);
    await repo.updateMany(
      { status: CampaignStatus.IDLE },
      { $set: { status: CampaignStatus.PAUSED } }
    );
  }
}
