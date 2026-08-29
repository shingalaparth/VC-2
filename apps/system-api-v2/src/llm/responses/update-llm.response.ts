import {
  ApiResponse,
  LlmParametersSchemaType,
  LlmProvider,
  UpdateLlmSchemaType,
} from '@repo/shared';

export class UpdateLlmResponse
  extends ApiResponse<UpdateLlmResponse>
  implements UpdateLlmSchemaType
{
  public provider: LlmProvider;
  public slug: string;
  public url: string;
  public parameters: LlmParametersSchemaType;
  public isUpdated: boolean;
}
