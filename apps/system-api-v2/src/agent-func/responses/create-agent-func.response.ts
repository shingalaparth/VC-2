import { ApiResponse, CreateAgentFuncSchemaType } from '@repo/shared';

export class CreateAgentFuncResponse
  extends ApiResponse<CreateAgentFuncSchemaType>
  implements CreateAgentFuncSchemaType
{
  public agentId: string;
  public funcId: string;
}
