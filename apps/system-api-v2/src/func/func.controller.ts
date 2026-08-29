import { Body, Controller, Delete, Get, Param, Post, Put, UseGuards } from '@nestjs/common';
import {
  AccessTokenGuard,
  CreateFuncDto,
  DeleteGeneralResponse,
  FuncService,
  Permission,
  RestController,
  UpdateFuncDto,
} from '@repo/shared';
import { CreateFuncResponse } from 'src/func/responses/create-func.response';
import { GetFuncResponse } from 'src/func/responses/get-func.response';
import { GetFuncsResponse } from 'src/func/responses/get-funcs.response';
import { UpdateFuncResponse } from 'src/func/responses/update-func.response';

@Controller({ path: 'functions', version: '1' })
export class FuncController extends RestController {
  public constructor(service: FuncService) {
    super(service);
  }

  @Post()
  @Permission(['authenticated'])
  public async create(@Body() payload: CreateFuncDto): Promise<CreateFuncResponse> {
    const func = await this.createModel(payload);

    return new CreateFuncResponse(func);
  }

  @Put(':id')
  @Permission(['authenticated'])
  public async update(
    @Param('id') id: string,
    @Body() payload: Partial<UpdateFuncDto>
  ): Promise<UpdateFuncResponse> {
    const { isUpdated, updatedModel } = await this.updateModel(id, payload);

    return new UpdateFuncResponse({ isUpdated, ...updatedModel });
  }

  @Get(':id')
  @Permission(['authenticated'])
  public async getById(@Param('id') id: string): Promise<GetFuncResponse> {
    const func = await this.getModelById(id);

    return new GetFuncResponse(func);
  }

  @Get('slug/:slugName')
  @Permission(['internal'])
  @UseGuards(AccessTokenGuard)
  public async getBySlugName(@Param('slugName') slugName: string): Promise<GetFuncResponse> {
    const func = await this.getService<FuncService>().findBySlug(slugName);

    return new GetFuncResponse(func);
  }

  @Get()
  @Permission(['authenticated'])
  public async getAll(): Promise<GetFuncsResponse[]> {
    const funcs = await this.getAllModels();

    return GetFuncsResponse.all(funcs);
  }

  @Delete(':id')
  @Permission(['authenticated'])
  public async remove(@Param('id') id: string): Promise<DeleteGeneralResponse> {
    const { isDeleted } = await this.removeModelById(id);

    return new DeleteGeneralResponse({ isDeleted });
  }
}
