import { ApiResponse, Language, SampleRate, SttModel, UpdateSttSchemaType } from '@repo/shared';

export class UpdateSttResponse
  extends ApiResponse<UpdateSttResponse>
  implements UpdateSttSchemaType
{
  public isUpdated: boolean;
  public provider: string;
  public slug: string;
  public language: Language;
  public sampleRate: SampleRate;
  public encoding: string;
  public model: SttModel;
}
