import { LlmEntity } from '@shared/database/models/llm';
import { LlmModel, LlmProvider } from '@shared/enums';
import type { MigrationInterface, QueryRunner } from 'typeorm';

export class TestLlms1736082811842 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const llmRepository = queryRunner.manager.getRepository(LlmEntity);

    await Promise.all([
      llmRepository.save(
        new LlmEntity({
          id: 'static-id',
          parameters: {
            apiKey: 'static-api-key',
            frequencyPenalty: 0,
            maxTokens: 0,
            model: LlmModel.GPT_4,
            presencePenalty: 0,
            temperature: 0,
            top: 0,
            stream: false,
          },
          provider: LlmProvider.OPEN_AI,
          slug: 'static llm',
          url: 'static-url',
        })
      ),
    ]);
  }

  public async down(): Promise<void> {}
}
