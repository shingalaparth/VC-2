import { AgentEntity } from '@shared/database/models/agent';
import { type MigrationInterface, type QueryRunner } from 'typeorm';

const DEFAULT_INTRO_LINE = 'Hi, how can I help you today?';

/**
 * Agents created before `introLine` existed have no value in MongoDB. Backfill a default so edit
 * forms and API validation have a non-empty intro line to load.
 */
export class BackfillAgentIntroLine1782739100000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const repo = queryRunner.manager.getMongoRepository(AgentEntity);

    await repo.updateMany(
      {
        $or: [{ introLine: { $exists: false } }, { introLine: null }, { introLine: '' }],
      },
      { $set: { introLine: DEFAULT_INTRO_LINE } }
    );
  }

  public async down(): Promise<void> {
    // Non-destructive backfill; leave values in place on rollback.
  }
}
