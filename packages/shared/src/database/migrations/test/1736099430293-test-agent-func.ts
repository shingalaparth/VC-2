import { AgentFuncEntity } from '@shared/database/models/agent-func';
import type { MigrationInterface, QueryRunner } from 'typeorm';

export class TestAgentFunc1736099430293 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const agentFuncRepository = queryRunner.manager.getRepository(AgentFuncEntity);

    await Promise.all([
      agentFuncRepository.save(
        new AgentFuncEntity({
          id: 'static-id',
          agentId: 'static-id',
          funcId: 'static-id',
        })
      ),
    ]);
  }

  public async down(): Promise<void> {}
}
