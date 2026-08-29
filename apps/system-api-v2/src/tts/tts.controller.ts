import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common';
import {
  CreateTtsDto,
  DeleteGeneralResponse,
  Permission,
  RestController,
  TtsService,
  UpdateTtsDto,
} from '@repo/shared';
import { CreateTtsResponse } from 'src/tts/responses/create-tts.response';
import { GetTtsResponse } from 'src/tts/responses/get-tts.response';
import { GetTtssResponse } from 'src/tts/responses/get-ttss.response';
import { UpdateTtsResponse } from 'src/tts/responses/update-tts.response';

@Controller({ path: 'ttss', version: '1' })
export class TtsController extends RestController {
  public constructor(service: TtsService) {
    super(service);
  }

  @Post()
  @Permission(['authenticated'])
  public async create(@Body() payload: CreateTtsDto): Promise<CreateTtsResponse> {
    const tts = await this.createModel(payload);

    return new CreateTtsResponse(tts);
  }

  @Put(':id')
  @Permission(['authenticated'])
  public async update(
    @Param('id') id: string,
    @Body() payload: Partial<UpdateTtsDto>
  ): Promise<UpdateTtsResponse> {
    const { isUpdated, updatedModel } = await this.updateModel(id, payload);

    return new UpdateTtsResponse({ isUpdated, ...updatedModel });
  }

  @Get(':id')
  @Permission(['authenticated'])
  public async getById(@Param('id') id: string): Promise<GetTtsResponse> {
    const tts = await this.getModelById(id);

    return new GetTtsResponse(tts);
  }

  @Get()
  @Permission(['authenticated'])
  public async getAll(): Promise<GetTtssResponse[]> {
    const ttss = await this.getAllModels();

    return GetTtssResponse.all(ttss);
  }

  @Delete(':id')
  @Permission(['authenticated'])
  public async remove(@Param('id') id: string): Promise<DeleteGeneralResponse> {
    const { isDeleted } = await this.removeModelById(id);

    return new DeleteGeneralResponse({ isDeleted });
  }
}
