import { ApiResponse, LlmParametersSchemaType, LlmProvider, LlmSchemaType } from '@repo/shared';

export class GetLlmResponse extends ApiResponse<LlmSchemaType> implements LlmSchemaType {
  public createdAt: number;
  public provider: LlmProvider;
  public slug: string;
  public url: string;
  public parameters: LlmParametersSchemaType;
}
