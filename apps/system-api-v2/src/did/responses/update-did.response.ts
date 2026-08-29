import { ApiResponse, DidType, UpdateDidSchemaType } from '@repo/shared';

export class UpdateDidResponse
  extends ApiResponse<UpdateDidResponse>
  implements UpdateDidSchemaType
{
  public isUpdated: boolean;
  public didNumber: string;
  public didType: DidType;
  public audioSocket: string;
}
