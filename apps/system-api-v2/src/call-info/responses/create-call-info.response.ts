import { ApiResponse } from '@repo/shared';
import { CreateCallInfoSchemaType } from '@repo/shared/dist/database/models/call-info/call-info.schema';

export class CreateCallInfoResponse
  extends ApiResponse<CreateCallInfoSchemaType>
  implements CreateCallInfoSchemaType
{
  public callId: string;
  public data?: any;
}
