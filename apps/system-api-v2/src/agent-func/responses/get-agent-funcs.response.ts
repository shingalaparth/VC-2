import { AgentFuncSchemaType, ApiResponse } from '@repo/shared';

export class GetAgentFuncsResponse
  extends ApiResponse<GetAgentFuncsResponse>
  implements AgentFuncSchemaType
{
  public createdAt: number;
  public agentId: string;
  public funcId: string;
  public agentName: string | null;
  public functionName: string | null;

  static all(items: unknown[]) {
    return items.map((item) => new GetAgentFuncsResponse(item));
  }
}
