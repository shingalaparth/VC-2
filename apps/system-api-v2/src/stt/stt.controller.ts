import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common';
import {
  CreateSttDto,
  DeleteGeneralResponse,
  Permission,
  RestController,
  SttService,
  UpdateSttDto,
} from '@repo/shared';
import { CreateSttResponse } from 'src/stt/responses/create-stt.response';
import { GetSttResponse } from 'src/stt/responses/get-stt.response';
import { GetSttsResponse } from 'src/stt/responses/get-stts.response';
import { UpdateSttResponse } from 'src/stt/responses/update-stt.response';

@Controller({ path: 'stts', version: '1' })
export class SttController extends RestController {
  public constructor(service: SttService) {
    super(service);
  }

  @Post()
  @Permission(['authenticated'])
  public async create(@Body() payload: CreateSttDto): Promise<CreateSttResponse> {
    const stt = await this.createModel(payload);

    return new CreateSttResponse(stt);
  }

  @Put(':id')
  @Permission(['authenticated'])
  public async update(
    @Param('id') id: string,
    @Body() payload: Partial<UpdateSttDto>
  ): Promise<UpdateSttResponse> {
    const { isUpdated, updatedModel } = await this.updateModel(id, payload);

    return new UpdateSttResponse({ isUpdated, ...updatedModel });
  }

  @Get(':id')
  @Permission(['authenticated'])
  public async getById(@Param('id') id: string): Promise<GetSttResponse> {
    const stt = await this.getModelById(id);

    return new GetSttResponse(stt);
  }

  @Get()
  @Permission(['authenticated'])
  public async getAll(): Promise<GetSttsResponse[]> {
    const stts = await this.getAllModels();

    return GetSttsResponse.all(stts);
  }

  @Delete(':id')
  @Permission(['authenticated'])
  public async remove(@Param('id') id: string): Promise<DeleteGeneralResponse> {
    const { isDeleted } = await this.removeModelById(id);

    return new DeleteGeneralResponse({ isDeleted });
  }
}
