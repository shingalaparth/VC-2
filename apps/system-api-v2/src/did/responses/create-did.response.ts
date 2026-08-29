import { ApiResponse, CreateDidSchemaType, DidType } from '@repo/shared';

export class CreateDidResponse
  extends ApiResponse<CreateDidSchemaType>
  implements CreateDidSchemaType
{
  public didNumber: string;
  public didType: DidType;
  public audioSocket: string;
}
