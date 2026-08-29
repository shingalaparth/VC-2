import { CallInfoEntity } from '@shared/database/models/call-info';
import type { MigrationInterface, QueryRunner } from 'typeorm';

export class TestCallsInfo1736082839446 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const callInfoRepository = queryRunner.manager.getRepository(CallInfoEntity);

    await Promise.all([
      callInfoRepository.save(
        new CallInfoEntity({
          id: 'static-id',
          callId: '12',
          data: { payload: 'test' },
        })
      ),
    ]);
  }

  public async down(): Promise<void> {}
}
