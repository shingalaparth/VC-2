import { ApiResponse, DidSchemaType, DidType } from '@repo/shared';

export class GetDidResponse extends ApiResponse<DidSchemaType> implements DidSchemaType {
  public createdAt: number;
  public didNumber: string;
  public didType: DidType;
  public audioSocket: string;
}
