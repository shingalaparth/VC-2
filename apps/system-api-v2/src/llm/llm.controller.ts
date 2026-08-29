import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common';
import {
  CreateLlmDto,
  DeleteGeneralResponse,
  LlmService,
  Permission,
  RestController,
  UpdateLlmDto,
} from '@repo/shared';
import { CreateLlmResponse } from 'src/llm/responses/create-llm.response';
import { GetLlmResponse } from 'src/llm/responses/get-llm.response';
import { GetLlmsResponse } from 'src/llm/responses/get-llms.response';
import { UpdateLlmResponse } from 'src/llm/responses/update-llm.response';

@Controller({ path: 'llms', version: '1' })
export class LlmController extends RestController {
  public constructor(service: LlmService) {
    super(service);
  }

  @Post()
  @Permission(['authenticated'])
  public async create(@Body() payload: CreateLlmDto): Promise<CreateLlmResponse> {
    const llm = await this.createModel(payload);

    return new CreateLlmResponse(llm);
  }

  @Put(':id')
  @Permission(['authenticated'])
  public async update(
    @Param('id') id: string,
    @Body() payload: Partial<UpdateLlmDto>
  ): Promise<UpdateLlmResponse> {
    const { isUpdated, updatedModel } = await this.updateModel(id, payload);

    return new UpdateLlmResponse({ isUpdated, ...updatedModel });
  }

  @Get(':id')
  @Permission(['authenticated'])
  public async getById(@Param('id') id: string): Promise<GetLlmResponse> {
    const llm = await this.getModelById(id);

    return new GetLlmResponse(llm);
  }

  @Get()
  @Permission(['authenticated'])
  public async getAll(): Promise<GetLlmsResponse[]> {
    const llms = await this.getAllModels();

    return GetLlmsResponse.all(llms);
  }

  @Delete(':id')
  @Permission(['authenticated'])
  public async remove(@Param('id') id: string): Promise<DeleteGeneralResponse> {
    const { isDeleted } = await this.removeModelById(id);

    return new DeleteGeneralResponse({ isDeleted });
  }
}
