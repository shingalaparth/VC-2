import { AgentFuncSchemaType, ApiResponse } from '@repo/shared';

export class GetAgentFuncResponse
  extends ApiResponse<AgentFuncSchemaType>
  implements AgentFuncSchemaType
{
  public createdAt: number;
  public agentId: string;
  public funcId: string;
}
