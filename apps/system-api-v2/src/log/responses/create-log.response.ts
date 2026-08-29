import { HttpStatus } from '@nestjs/common';
import { ApiResponse, CreateLogSchemaType, HttpMethod } from '@repo/shared';

export class CreateLogResponse
  extends ApiResponse<CreateLogSchemaType>
  implements CreateLogSchemaType
{
  public status: HttpStatus;
  public endpoint: string;
  public method: HttpMethod;
  public payload?: any;
  public response?: any;
}
