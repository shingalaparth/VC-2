import { ApiResponse, FuncType, UpdateFuncSchemaType } from '@repo/shared';

export class UpdateFuncResponse
  extends ApiResponse<UpdateFuncResponse>
  implements UpdateFuncSchemaType
{
  public type: FuncType;
  public name: string;
  public slug: string;
  public description: string;
  public mapping: boolean;
  public parameter: string | {};
  public apiConfig?: string | {};
  public isUpdated: boolean;
}
