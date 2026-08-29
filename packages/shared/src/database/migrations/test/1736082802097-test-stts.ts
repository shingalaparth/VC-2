import { SttEntity } from '@shared/database/models/stt';
import { AudioEncoding, Language, SampleRate, SttModel } from '@shared/enums';
import { SttProvider } from '@shared/enums/stt-provider.enum';
import type { MigrationInterface, QueryRunner } from 'typeorm';

export class TestStts1736082802097 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const sttRepository = queryRunner.manager.getRepository(SttEntity);

    await Promise.all([
      sttRepository.save(
        new SttEntity({
          id: 'static-id',
          encoding: AudioEncoding.LINEAR_16,
          language: Language.EN,
          model: SttModel.NOVA_2,
          provider: SttProvider.DEEP_GRAM,
          sampleRate: SampleRate.SR_8000,
          slug: 'static stt',
        })
      ),
    ]);
  }

  public async down(): Promise<void> {}
}
