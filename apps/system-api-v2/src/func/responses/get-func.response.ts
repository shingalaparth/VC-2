import { ApiResponse, FuncSchemaType, FuncType } from '@repo/shared';

export class GetFuncResponse extends ApiResponse<FuncSchemaType> implements FuncSchemaType {
  public createdAt: number;
  public type: FuncType;
  public name: string;
  public slug: string;
  public description: string;
  public mapping: boolean;
  public parameter: string | {};
  public apiConfig?: string | {};
}
