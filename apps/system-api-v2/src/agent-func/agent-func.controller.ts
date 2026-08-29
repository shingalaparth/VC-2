import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import {
  AgentFuncService,
  AgentService,
  CreateAgentFuncDto,
  DeleteGeneralResponse,
  FuncService,
  Permission,
  RestController,
  UpdateAgentFuncDto,
} from '@repo/shared';
import { CreateAgentFuncResponse } from 'src/agent-func/responses/create-agent-func.response';
import { GetAgentFuncResponse } from 'src/agent-func/responses/get-agent-func.response';
import { GetAgentFuncsResponse } from 'src/agent-func/responses/get-agent-funcs.response';
import { UpdateAgentFuncResponse } from 'src/agent-func/responses/update-agent-func.response';

@Controller({ path: 'agents-functions', version: '1' })
export class AgentFuncController extends RestController {
  public constructor(
    service: AgentFuncService,
    private readonly agentService: AgentService,
    private readonly funcService: FuncService
  ) {
    super(service);
  }

  @Post()
  @Permission(['authenticated'])
  public async create(@Body() payload: CreateAgentFuncDto): Promise<CreateAgentFuncResponse> {
    const agentFunc = await this.createModel(payload);

    return new CreateAgentFuncResponse(agentFunc);
  }

  @Put(':id')
  @Permission(['authenticated'])
  public async update(
    @Param('id') id: string,
    @Body() payload: Partial<UpdateAgentFuncDto>
  ): Promise<UpdateAgentFuncResponse> {
    const { isUpdated, updatedModel } = await this.updateModel(id, payload);

    return new UpdateAgentFuncResponse({ isUpdated, ...updatedModel });
  }

  @Get(':id')
  @Permission(['authenticated'])
  public async getById(@Param('id') id: string): Promise<GetAgentFuncResponse> {
    const agentFunc = await this.getModelById(id);

    return new GetAgentFuncResponse(agentFunc);
  }

  @Get()
  @Permission(['authenticated'])
  public async getAll(): Promise<GetAgentFuncsResponse[]> {
    // TODO: we need pagination here and probably for all getAll endpoints in other controllers
    const agents = await this.agentService.findAll({});
    const funcs = await this.funcService.findAll({});
    const agentFuncs = await this.getAllModels();
    const binds = agentFuncs.map((agentFunc) => {
      const agent = agents.find((agent) => agent.id === agentFunc.agentId);
      const func = funcs.find((func) => func.id === agentFunc.funcId);

      return {
        ...agentFunc,
        agentName: agent?.agentName ?? null,
        functionName: func?.name ?? null,
      };
    });

    return GetAgentFuncsResponse.all(binds);
  }

  @Delete(':id')
  @Permission(['authenticated'])
  public async remove(
    @Param('id') id: string,
    @Query('funcId') funcId: string
  ): Promise<DeleteGeneralResponse> {
    if (!funcId) {
      throw new BadRequestException('funcId is required');
    }

    const { isDeleted } = await this.getService<AgentFuncService>().removeBinding(id, funcId);

    return new DeleteGeneralResponse({ isDeleted });
  }
}
