import { AgentSchemaType, ApiResponse, Gender } from '@repo/shared';

export class GetAgentsResponse extends ApiResponse<GetAgentsResponse> implements AgentSchemaType {
  public createdAt: number;
  public status: boolean;
  public agentName: string;
  public gender: Gender;
  public agentType: string;
  public didId: string;
  public sttId: string;
  public ttsId: string;
  public llmId: string;
  public context: string;
  public introLine: string;

  static all(items: unknown[]) {
    return items.map((item) => new GetAgentsResponse(item));
  }
}
