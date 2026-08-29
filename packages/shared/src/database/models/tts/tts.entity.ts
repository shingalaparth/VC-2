import { BaseModel } from '@shared/database/models/base.schema';
import { TtsSchemaType } from '@shared/database/models/tts/tts.schema';
import { AudioEncoding, Language } from '@shared/enums';
import { SampleRate } from '@shared/enums/sample-rate.enum';
import { TtsProvider } from '@shared/enums/tts-provider.enum';
import { TtsSpeaker } from '@shared/enums/tts-speaker.enum';
import { Column, Entity } from 'typeorm';

@Entity('ttss')
export class TtsEntity extends BaseModel<Partial<TtsSchemaType>> implements TtsSchemaType {
  @Column({
    enum: TtsProvider,
    default: TtsProvider.DEEP_GRAM,
    type: 'enum',
  })
  public provider: TtsProvider;

  @Column('string')
  public slug: string;

  @Column({
    enum: TtsSpeaker,
    default: TtsSpeaker.AURA_2_ARCAS_EN,
    type: 'enum',
  })
  public speaker: TtsSpeaker;

  @Column({
    enum: SampleRate,
    default: SampleRate.SR_8000,
    type: 'enum',
  })
  public sampleRate: SampleRate;

  @Column({
    enum: AudioEncoding,
    default: AudioEncoding.LINEAR_16,
    type: 'enum',
  })
  public encoding: AudioEncoding;

  @Column({
    enum: Language,
    default: Language.EN,
    type: 'enum',
  })
  public language: Language;
}
