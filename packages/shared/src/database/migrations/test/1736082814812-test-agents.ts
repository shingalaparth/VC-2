import { AgentEntity } from '@shared/database/models/agent';
import { Gender } from '@shared/enums';
import type { MigrationInterface, QueryRunner } from 'typeorm';

export class TestAgents1736082814812 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const agentRepository = queryRunner.manager.getRepository(AgentEntity);

    await Promise.all([
      agentRepository.save(
        new AgentEntity({
          id: 'static-id',
          agentName: 'test agent',
          agentType: 'static',
          context: 'some context contains rules and behaviors',
          introLine: 'Hi, this is a test agent. How can I help you today?',
          didId: 'static-id',
          llmId: 'static-id',
          sttId: 'static-id',
          ttsId: 'static-id',
          gender: Gender.MALE,
          status: true,
        })
      ),
    ]);
  }

  public async down(): Promise<void> {}
}
