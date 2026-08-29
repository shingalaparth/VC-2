import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { JobServiceModule } from '@repo/shared';
import { E123CheckSignatureStatusTaskProvider } from 'src/scheduler/tasks/e123/e123-check-signature-status-task.provider';
import { E123CompleteEnrolmentTaskProvider } from 'src/scheduler/tasks/e123/e123-complete-enrolment-task.provider';
import { SystemApiTaskProvider } from 'src/scheduler/tasks/system-api/system-api-task.provider';
import { SchedulerProvider } from './scheduler.provider';

@Module({
  imports: [ScheduleModule.forRoot(), JobServiceModule],
  providers: [
    SchedulerProvider,
    E123CheckSignatureStatusTaskProvider,
    E123CompleteEnrolmentTaskProvider,
    SystemApiTaskProvider,
  ],
})
export class SchedulerModule {}
