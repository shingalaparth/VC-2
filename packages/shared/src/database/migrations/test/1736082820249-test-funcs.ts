import { FuncEntity } from '@shared/database/models/func';
import { FuncType } from '@shared/enums';
import type { MigrationInterface, QueryRunner } from 'typeorm';

export class TestFuncs1736082820249 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const funcRepository = queryRunner.manager.getRepository(FuncEntity);

    await Promise.all([
      funcRepository.save(
        new FuncEntity({
          id: 'static-id',
          apiConfig: { method: 'GET', path: 'https://thirdpartylib.com/test' },
          description: 'very powerful function',
          mapping: true,
          name: 'Best Function',
          parameter: { test: 'Passed' },
          slug: 'bf',
          type: FuncType.API,
        })
      ),
      funcRepository.save(
        new FuncEntity({
          id: 'static-id-2',
          apiConfig: { method: 'GET', path: 'https://thirdpartylib.com/test-2' },
          description: 'E123',
          mapping: false,
          name: 'Basic Parser',
          parameter: { test: 'All passed' },
          slug: 'BPF',
          type: FuncType.API,
        })
      ),
    ]);
  }

  public async down(): Promise<void> {}
}
