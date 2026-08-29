import { ApiResponse, CreateAgentSchemaType, Gender } from '@repo/shared';

export class CreateAgentResponse
  extends ApiResponse<CreateAgentSchemaType>
  implements CreateAgentSchemaType
{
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
}
