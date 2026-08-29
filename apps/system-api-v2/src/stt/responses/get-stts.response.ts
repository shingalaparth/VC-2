import { ApiResponse, Language, SampleRate, SttModel, SttSchemaType } from '@repo/shared';

export class GetSttsResponse extends ApiResponse<GetSttsResponse> implements SttSchemaType {
  public createdAt: number;
  public provider: string;
  public slug: string;
  public language: Language;
  public sampleRate: SampleRate;
  public encoding: string;
  public model: SttModel;

  static all(items: unknown[]) {
    return items.map((item) => new GetSttsResponse(item));
  }
}
