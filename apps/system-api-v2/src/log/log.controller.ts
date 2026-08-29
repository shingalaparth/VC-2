import { Body, Controller, Delete, Get, Param, Post, UseGuards } from '@nestjs/common';
import {
  AccessTokenGuard,
  CreateLogDto,
  DeleteGeneralResponse,
  LogService,
  Permission,
  RestController,
} from '@repo/shared';
import { CreateLogResponse } from 'src/log/responses/create-log.response';
import { GetLogResponse } from 'src/log/responses/get-log.response';
import { GetLogsResponse } from 'src/log/responses/get-logs.response';

@Controller({ path: 'logs', version: '1' })
export class LogController extends RestController {
  public constructor(service: LogService) {
    super(service);
  }

  @Post()
  @Permission(['internal'])
  @UseGuards(AccessTokenGuard)
  public async create(@Body() payload: CreateLogDto): Promise<CreateLogResponse> {
    const log = await this.createModel(payload);

    return new CreateLogResponse(log);
  }

  @Get(':id')
  @Permission(['authenticated'])
  public async getById(@Param('id') id: string): Promise<GetLogResponse> {
    const log = await this.getModelById(id);

    return new GetLogResponse(log);
  }

  @Get()
  @Permission(['authenticated'])
  public async getAll(): Promise<GetLogsResponse[]> {
    const logs = await this.getAllModels();

    return GetLogsResponse.all(logs);
  }

  @Delete(':id')
  @Permission(['authenticated'])
  public async remove(@Param('id') id: string): Promise<DeleteGeneralResponse> {
    const { isDeleted } = await this.removeModelById(id);

    return new DeleteGeneralResponse({ isDeleted });
  }
}
