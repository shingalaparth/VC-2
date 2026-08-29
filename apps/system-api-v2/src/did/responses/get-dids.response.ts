import { ApiResponse, DidSchemaType, DidType } from '@repo/shared';

export class GetDidsResponse extends ApiResponse<GetDidsResponse> implements DidSchemaType {
  public createdAt: number;
  public didNumber: string;
  public didType: DidType;
  public audioSocket: string;
  public isBound: boolean;

  static all(dids: unknown[]) {
    return dids.map((did) => new GetDidsResponse(did));
  }
}
