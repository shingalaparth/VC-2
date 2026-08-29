import { ApiResponse, Gender, UpdateAgentSchemaType } from '@repo/shared';

export class UpdateAgentResponse
  extends ApiResponse<UpdateAgentResponse>
  implements UpdateAgentSchemaType
{
  public isUpdated: boolean;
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
