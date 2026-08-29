import { BaseModel } from '@shared/database/models/base.schema';
import { SttSchemaType } from '@shared/database/models/stt/stt.schema';
import { AudioEncoding } from '@shared/enums/audio-encoding.enum';
import { Language } from '@shared/enums/language.enum';
import { SampleRate } from '@shared/enums/sample-rate.enum';
import { SttModel } from '@shared/enums/stt-model.enum';
import { SttProvider } from '@shared/enums/stt-provider.enum';
import { Column, Entity } from 'typeorm';

@Entity('stts')
export class SttEntity extends BaseModel<Partial<SttSchemaType>> implements SttSchemaType {
  @Column({
    enum: SttModel,
    default: SttModel.NOVA_2,
    type: 'enum',
  })
  public model: SttModel;

  @Column('string')
  public provider: SttProvider;

  @Column('string')
  public slug: string;

  @Column({
    enum: Language,
    default: Language.EN,
    type: 'enum',
  })
  public language: Language;

  @Column({
    enum: AudioEncoding,
    default: AudioEncoding.LINEAR_16,
    type: 'enum',
  })
  public encoding: AudioEncoding;

  @Column({
    enum: SampleRate,
    default: SampleRate.SR_8000,
    type: 'enum',
  })
  public sampleRate: SampleRate;
}
