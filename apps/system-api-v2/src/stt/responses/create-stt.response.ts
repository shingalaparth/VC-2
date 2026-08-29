import { ApiResponse, CreateSttSchemaType, Language, SampleRate, SttModel } from '@repo/shared';

export class CreateSttResponse
  extends ApiResponse<CreateSttSchemaType>
  implements CreateSttSchemaType
{
  public provider: string;
  public slug: string;
  public language: Language;
  public sampleRate: SampleRate;
  public encoding: string;
  public model: SttModel;
}
