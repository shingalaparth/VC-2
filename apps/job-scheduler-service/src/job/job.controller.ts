import { Body, Controller, Delete, Get, Param, Post, Put, UseGuards } from '@nestjs/common';
import {
  AccessTokenGuard,
  CreateJobDto,
  DeleteGeneralResponse,
  JobService,
  Permission,
  RestController,
  UpdateJobDto,
} from '@repo/shared';
import { CreateJobResponse } from 'src/job/responses/create-job.response';
import { GetJobResponse } from 'src/job/responses/get-job.response';
import { GetJobsResponse } from 'src/job/responses/get-jobs.response';
import { UpdateJobResponse } from 'src/job/responses/update-job.response';

@Controller({ path: 'jobs', version: '1' })
export class JobController extends RestController {
  public constructor(service: JobService) {
    super(service);
  }

  @Post()
  @Permission(['internal'])
  @UseGuards(AccessTokenGuard)
  public async create(@Body() payload: CreateJobDto): Promise<CreateJobResponse> {
    const now = new Date().getTime();
    if (payload.executionTimestamp < now) {
      payload.executionTimestamp = now;
    }
    const job = await this.createModel(payload);
    return new CreateJobResponse(job);
  }

  @Put(':id')
  @Permission(['internal'])
  @UseGuards(AccessTokenGuard)
  public async update(
    @Param('id') id: string,
    @Body() payload: Partial<UpdateJobDto>
  ): Promise<UpdateJobResponse> {
    const { isUpdated, updatedModel } = await this.updateModel(id, payload);

    return new UpdateJobResponse({ isUpdated, ...updatedModel });
  }

  @Get(':id')
  @Permission(['internal'])
  @UseGuards(AccessTokenGuard)
  public async getById(@Param('id') id: string): Promise<GetJobResponse> {
    const agent = await this.getModelById(id);

    return new GetJobResponse(agent);
  }

  @Get()
  @Permission(['internal'])
  @UseGuards(AccessTokenGuard)
  public async getAll(): Promise<GetJobsResponse[]> {
    const jobs = await this.getAllModels();

    return GetJobsResponse.all(jobs);
  }

  @Delete(':id')
  @Permission(['internal'])
  @UseGuards(AccessTokenGuard)
  public async remove(@Param('id') id: string): Promise<DeleteGeneralResponse> {
    const { isDeleted } = await this.removeModelById(id);

    return new DeleteGeneralResponse({ isDeleted });
  }
}
