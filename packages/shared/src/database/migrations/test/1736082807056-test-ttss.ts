import { TtsEntity } from '@shared/database/models/tts';
import { AudioEncoding, Language, SampleRate, TtsProvider, TtsSpeaker } from '@shared/enums';
import type { MigrationInterface, QueryRunner } from 'typeorm';

export class TestTtss1736082807056 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const ttsRepository = queryRunner.manager.getRepository(TtsEntity);

    await Promise.all([
      ttsRepository.save(
        new TtsEntity({
          id: 'static-id',
          encoding: AudioEncoding.LINEAR_16,
          language: Language.EN,
          provider: TtsProvider.DEEP_GRAM,
          sampleRate: SampleRate.SR_8000,
          slug: 'static tts',
          speaker: TtsSpeaker.AURA_2_ARCAS_EN,
        })
      ),
    ]);
  }

  public async down(): Promise<void> {}
}
