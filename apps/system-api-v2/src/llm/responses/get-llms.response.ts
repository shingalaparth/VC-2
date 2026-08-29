import { ApiResponse, LlmParametersSchemaType, LlmProvider, LlmSchemaType } from '@repo/shared';

export class GetLlmsResponse extends ApiResponse<GetLlmsResponse> implements LlmSchemaType {
  public createdAt: number;
  public provider: LlmProvider;
  public slug: string;
  public url: string;
  public parameters: LlmParametersSchemaType;

  static all(items: unknown[]) {
    return items.map((item) => new GetLlmsResponse(item));
  }
}
