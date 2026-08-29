import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common';
import {
  AgentService,
  CreateAgentDto,
  DeleteGeneralResponse,
  Permission,
  RestController,
  UpdateAgentDto,
} from '@repo/shared';
import { AgentDialNumberCache } from 'src/agent/agent-dial-number-cache';
import { CreateAgentResponse } from 'src/agent/responses/create-agent.response';
import { GetAgentResponse } from 'src/agent/responses/get-agent.response';
import { GetAgentsResponse } from 'src/agent/responses/get-agents.response';
import { UpdateAgentResponse } from 'src/agent/responses/update-agent.response';

@Controller({ path: 'agents', version: '1' })
export class AgentController extends RestController {
  public constructor(
    service: AgentService,
    private readonly dialNumberCache: AgentDialNumberCache
  ) {
    super(service);
  }

  @Post()
  @Permission(['authenticated'])
  public async create(@Body() payload: CreateAgentDto): Promise<CreateAgentResponse> {
    const agent = await this.createModel(payload);

    return new CreateAgentResponse(agent);
  }

  @Post(':id/clone')
  @Permission(['authenticated'])
  public async clone(@Param('id') id: string): Promise<CreateAgentResponse> {
    const agent = await this.getService<AgentService>().cloneAgent(id);

    return new CreateAgentResponse(agent);
  }

  @Put(':id')
  @Permission(['authenticated'])
  public async update(
    @Param('id') id: string,
    @Body() payload: Partial<UpdateAgentDto>
  ): Promise<UpdateAgentResponse> {
    const { isUpdated, updatedModel } = await this.updateModel(id, payload);

    // The agent's number may have changed, so clear the saved one.
    // The next call will look up the new number instead of using the old one.
    await this.dialNumberCache.invalidate(id);

    return new UpdateAgentResponse({ isUpdated, ...updatedModel });
  }

  @Get(':id')
  @Permission(['authenticated'])
  public async getById(@Param('id') id: string): Promise<GetAgentResponse> {
    const agent = await this.getModelById(id);

    return new GetAgentResponse(agent);
  }

  @Get()
  @Permission(['authenticated'])
  public async getAll(): Promise<GetAgentsResponse[]> {
    const agents = await this.getAllModels();

    return GetAgentsResponse.all(agents);
  }

  @Delete(':id')
  @Permission(['elevated'])
  public async remove(@Param('id') id: string): Promise<DeleteGeneralResponse> {
    const { isDeleted } = await this.removeModelById(id);

    return new DeleteGeneralResponse({ isDeleted });
  }
}
