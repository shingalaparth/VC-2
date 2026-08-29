import { LlmEntity, type LlmSchemaType } from '@shared/database/models/llm';
import { SttEntity, type SttSchemaType } from '@shared/database/models/stt';
import { TtsEntity, type TtsSchemaType } from '@shared/database/models/tts';
import {
  AudioEncoding,
  Language,
  LlmModel,
  LlmProvider,
  SampleRate,
  SttModel,
  TtsProvider,
  TtsSpeaker,
} from '@shared/enums';
import { SttProvider } from '@shared/enums/stt-provider.enum';
import type { MigrationInterface, QueryRunner } from 'typeorm';

type IgnoreProperties = 'id' | 'createdAt' | 'updatedAt' | 'deletedAt' | 'vc';

// MY_NEW_BRAND: KEEP — provider slugs are stored in the database and compared by generic provider logic.
// Renaming them would break existing lookups; these are vendor identifiers, not former-owner branding.
const predefinedStts: Omit<SttSchemaType, IgnoreProperties>[] = [
  {
    provider: SttProvider.DEEP_GRAM,
    slug: 'deepgram',
    language: Language.EN,
    sampleRate: SampleRate.SR_16000,
    encoding: AudioEncoding.LINEAR_16,
    model: SttModel.FLUX_GENERAL_EN,
  },
  {
    provider: SttProvider.DEEP_GRAM,
    slug: 'deepgram',
    language: Language.ES,
    sampleRate: SampleRate.SR_16000,
    encoding: AudioEncoding.LINEAR_16,
    model: SttModel.NOVA_3,
  },
];

// MY_NEW_BRAND: KEEP — the openai slug/provider value is persisted and used by generic LLM selection logic.
// The URL and credential are owner-controlled environment values and are blank until explicitly configured.
const predefinedLlms: Omit<LlmSchemaType, IgnoreProperties>[] = [
  {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    provider: LlmProvider.OPEN_AI.toLowerCase() as any,
    slug: 'openai',
    url: process.env.OPENAI_API_BASE_URL?.trim() || '',
    parameters: {
      apiKey: process.env.OPENAI_API_KEY?.trim() || '',
      model: LlmModel.GPT_4O,
      temperature: 0.9,
      maxTokens: 256,
      frequencyPenalty: 0,
      presencePenalty: 0,
      stream: true,
      top: 1,
    },
  },
];

// MY_NEW_BRAND: KEEP — provider and speaker enums are logic values shared by the API and worker.
const predefinedTtss: Omit<TtsSchemaType, IgnoreProperties>[] = [
  {
    provider: TtsProvider.DEEP_GRAM,
    slug: 'deepgram',
    language: Language.EN,
    sampleRate: SampleRate.SR_8000,
    encoding: AudioEncoding.MP3,
    speaker: TtsSpeaker.AURA_2_ARCAS_EN,
  },
  {
    provider: TtsProvider.DEEP_GRAM,
    slug: 'deepgram',
    language: Language.EN,
    sampleRate: SampleRate.SR_8000,
    encoding: AudioEncoding.LINEAR_16,
    speaker: TtsSpeaker.AURA_2_ASTERIA_EN,
  },
];

export class ImportDefaultData1738685663304 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // MY_NEW_BRAND: Former-owner agents, DIDs, phone numbers, functions, products, and tenant data were removed.
    // A fresh database receives only generic provider catalogs and the environment-defined administrator.
    const sttRepository = queryRunner.manager.getRepository(SttEntity);
    const ttsRepository = queryRunner.manager.getRepository(TtsEntity);
    const llmRepository = queryRunner.manager.getRepository(LlmEntity);

    await Promise.all([
      ...predefinedStts.map((item) => sttRepository.save(new SttEntity(item))),
      ...predefinedTtss.map((item) => ttsRepository.save(new TtsEntity(item))),
      ...predefinedLlms.map((item) => llmRepository.save(new LlmEntity(item))),
    ]);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const sttRepository = queryRunner.manager.getRepository(SttEntity);
    const ttsRepository = queryRunner.manager.getRepository(TtsEntity);
    const llmRepository = queryRunner.manager.getRepository(LlmEntity);
    await Promise.all([
      sttRepository.delete({ slug: 'deepgram' }),
      ttsRepository.delete({ slug: 'deepgram' }),
      llmRepository.delete({ slug: 'openai' }),
    ]);
  }
}
