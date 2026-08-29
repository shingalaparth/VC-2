import { ApiResponse } from '@shared/api/response/api-response';

export class DeleteGeneralResponse extends ApiResponse<DeleteGeneralResponse> {
  public isDeleted: boolean;
}
