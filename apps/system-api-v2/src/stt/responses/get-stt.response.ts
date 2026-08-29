import { ApiResponse, Language, SampleRate, SttModel, SttSchemaType } from '@repo/shared';

export class GetSttResponse extends ApiResponse<SttSchemaType> implements SttSchemaType {
  public createdAt: number;
  public provider: string;
  public slug: string;
  public language: Language;
  public sampleRate: SampleRate;
  public encoding: string;
  public model: SttModel;
}
