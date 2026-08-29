import { ApiResponse, DidSchemaType } from '@repo/shared';

export class GetDidWithQueryResponse extends ApiResponse<GetDidWithQueryResponse> {
  public callID: string;
  public did: DidSchemaType;
}
