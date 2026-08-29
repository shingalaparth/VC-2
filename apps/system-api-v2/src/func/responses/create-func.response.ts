import { ApiResponse, CreateFuncSchemaType, FuncType } from '@repo/shared';

export class CreateFuncResponse
  extends ApiResponse<CreateFuncSchemaType>
  implements CreateFuncSchemaType
{
  public type: FuncType;
  public name: string;
  public slug: string;
  public description: string;
  public mapping: boolean;
  public parameter: string | {};
  public apiConfig?: string | {};
}
