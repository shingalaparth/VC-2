import { LogEntity } from '@shared/database/models/log';
import { HttpMethod } from '@shared/enums';
import type { MigrationInterface, QueryRunner } from 'typeorm';

export class TestLogs1736082846219 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const logRepository = queryRunner.manager.getRepository(LogEntity);

    await Promise.all([
      logRepository.save(
        new LogEntity({
          id: 'static-id',
          endpoint: 'https://thirdpartylib.com/test',
          method: HttpMethod.GET,
          payload: { test: 'Passed' },
          response: { done: true },
          status: 200,
        })
      ),
    ]);
  }

  public async down(): Promise<void> {}
}
