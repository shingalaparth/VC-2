import { BaseModel } from '@shared/database/models/base.schema';
import { LlmSchemaType } from '@shared/database/models/llm/llm.schema';
import { LlmModel } from '@shared/enums/llm-model.enum';
import { LlmProvider } from '@shared/enums/llm-provider.enum';
import { Column, Entity } from 'typeorm';

@Entity('llms')
export class LlmEntity extends BaseModel<Partial<LlmSchemaType>> implements LlmSchemaType {
  @Column({
    enum: LlmProvider,
    default: LlmProvider.OPEN_AI,
    type: 'enum',
  })
  public provider: LlmProvider;

  @Column('string')
  public slug: string;

  @Column('string')
  public url: string;

  @Column('json')
  public parameters: {
    apiKey: string;
    model: LlmModel;
    temperature: number;
    maxTokens: number;
    frequencyPenalty: number;
    presencePenalty: number;
    stream: boolean;
    top: number;
  };
}
