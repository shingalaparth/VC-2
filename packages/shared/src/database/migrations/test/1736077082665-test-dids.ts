import { DidEntity } from '@shared/database/models/did';
import { DidType } from '@shared/enums';
import type { MigrationInterface, QueryRunner } from 'typeorm';

export class TestDids1736077082665 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const didRepository = queryRunner.manager.getRepository(DidEntity);

    await Promise.all([
      didRepository.save(
        new DidEntity({
          id: 'static-id',
          audioSocket: 'http://localhost:12000',
          didNumber: '10241024',
          didType: DidType.OUTBOUND,
        })
      ),
    ]);
  }

  public async down(): Promise<void> {}
}
