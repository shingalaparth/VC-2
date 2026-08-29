import { Module } from '@nestjs/common';
import { getDataSourceToken, getRepositoryToken, TypeOrmModule } from '@nestjs/typeorm';
import { DataSources } from '@shared/database/data-source';
import { JobEntity } from '@shared/database/models/job';
import { DataSource } from 'typeorm';
import { JobService } from './job.service';

@Module({
  imports: [TypeOrmModule.forFeature([JobEntity], DataSources.Main)],
  providers: [
    {
      provide: getRepositoryToken(JobEntity),
      inject: [getDataSourceToken(DataSources.Main)],
      useFactory(ds: DataSource) {
        return ds.getRepository(JobEntity);
      },
    },
    JobService,
  ],
  exports: [JobService],
})
export class JobServiceModule {}
