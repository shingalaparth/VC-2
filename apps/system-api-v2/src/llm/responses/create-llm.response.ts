import {
  ApiResponse,
  CreateLlmSchemaType,
  LlmParametersSchemaType,
  LlmProvider,
} from '@repo/shared';

export class CreateLlmResponse
  extends ApiResponse<CreateLlmSchemaType>
  implements CreateLlmSchemaType
{
  public parameters: LlmParametersSchemaType;
  public provider: LlmProvider;
  public slug: string;
  public url: string;
}
