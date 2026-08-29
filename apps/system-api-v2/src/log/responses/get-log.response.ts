import { HttpStatus } from '@nestjs/common';
import { ApiResponse, HttpMethod, LogSchemaType } from '@repo/shared';

export class GetLogResponse extends ApiResponse<LogSchemaType> implements LogSchemaType {
  public createdAt: number;
  public status: HttpStatus;
  public endpoint: string;
  public method: HttpMethod;
  public payload?: any;
  public response?: any;
}
