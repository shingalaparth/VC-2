import { ApiResponse, UpdateAgentFuncSchemaType } from '@repo/shared';

export class UpdateAgentFuncResponse
  extends ApiResponse<UpdateAgentFuncResponse>
  implements UpdateAgentFuncSchemaType
{
  public agentId: string;
  public funcId: string;

  public isUpdated: boolean;
}
