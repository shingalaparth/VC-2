import { ApiResponse, FuncSchemaType, FuncType } from '@repo/shared';

export class GetFuncsResponse extends ApiResponse<GetFuncsResponse> implements FuncSchemaType {
  public createdAt: number;
  public type: FuncType;
  public name: string;
  public slug: string;
  public description: string;
  public mapping: boolean;
  public parameter: string | {};
  public apiConfig?: string | {};

  static all(items: unknown[]) {
    return items.map((item) => new GetFuncsResponse(item));
  }
}
