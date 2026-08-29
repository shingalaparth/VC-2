import { HttpStatus } from '@nestjs/common';
import { ApiResponse, HttpMethod, LogSchemaType } from '@repo/shared';

export class GetLogsResponse extends ApiResponse<GetLogsResponse> implements LogSchemaType {
  public createdAt: number;
  public status: HttpStatus;
  public endpoint: string;
  public method: HttpMethod;
  public payload?: any;
  public response?: any;

  static all(items: unknown[]) {
    return items.map((item) => new GetLogsResponse(item));
  }
}
