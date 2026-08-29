import { Module } from '@nestjs/common';
import { JobServiceModule } from '@repo/shared';
import { JobController } from 'src/job/job.controller';

@Module({
  imports: [JobServiceModule],
  controllers: [JobController],
})
export class JobModule {}
